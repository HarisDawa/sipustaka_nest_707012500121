import {
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from '../books/book.entity';
import { Loan } from './loan.entity';

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book))
export class LoansService {
  constructor(loansRepository, booksRepository) {
    this.loansRepository = loansRepository;
    this.booksRepository = booksRepository;
  }

  toResponse(loan) {
    return {
      id: loan.id,
      book_id: loan.book_id,
      user_id: loan.user_id,
      tanggal_pinjam: loan.tanggal_pinjam,
      tanggal_kembali: loan.tanggal_kembali,
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book
        ? { id: loan.book.id, judul: loan.book.judul, penulis: loan.book.penulis }
        : null,
      user: loan.user
        ? { id: loan.user.id, name: loan.user.name, email: loan.user.email }
        : null,
    };
  }

  async findEntity(id) {
    const loan = await this.loansRepository.findOne({
      where: { id: Number(id) },
      relations: { book: true, user: true },
    });
    if (!loan) throw new NotFoundException('Data peminjaman tidak ditemukan');
    return loan;
  }

  async findOwnedLoan(id, userId) {
    const loan = await this.findEntity(id);
    if (loan.user_id !== Number(userId)) {
      throw new ForbiddenException('Anda tidak memiliki izin untuk mengubah peminjaman ini');
    }
    return loan;
  }

  async findMine(userId) {
    const loans = await this.loansRepository.find({
      where: { user_id: Number(userId) },
      relations: { book: true, user: true },
      order: { created_at: 'DESC' },
    });
    return loans.map((l) => this.toResponse(l));
  }

  async create(data, userId) {
    const book = await this.booksRepository.findOne({ where: { id: Number(data.book_id) } });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    if (book.stok <= 0) {
      throw new UnprocessableEntityException({
        message: 'Stok buku sedang kosong',
        errors: { book_id: ['Stok buku sedang kosong'] },
      });
    }

    book.stok -= 1;
    await this.booksRepository.save(book);

    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        book_id: book.id,
        user_id: Number(userId),
        tanggal_pinjam: data.tanggal_pinjam,
        tanggal_kembali: data.tanggal_kembali || null,
        status: 'Dipinjam',
      }),
    );
    return this.toResponse(await this.findEntity(loan.id));
  }

  async update(id, data, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    const prevStatus = loan.status;

    if (data.status !== undefined) loan.status = data.status;
    if (data.tanggal_kembali !== undefined) loan.tanggal_kembali = data.tanggal_kembali;
    if (prevStatus === 'Dipinjam' && loan.status === 'Dikembalikan') {
      if (!loan.tanggal_kembali) {
        loan.tanggal_kembali = new Date().toISOString().slice(0, 10);
      }
      const book = await this.booksRepository.findOne({ where: { id: loan.book_id } });
      if (book) {
        book.stok += 1;
        await this.booksRepository.save(book);
      }
    }

    await this.loansRepository.save(loan);
    return this.toResponse(await this.findEntity(loan.id));
  }

  async remove(id, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    if (loan.status === 'Dipinjam') {
      const book = await this.booksRepository.findOne({ where: { id: loan.book_id } });
      if (book) {
        book.stok += 1;
        await this.booksRepository.save(book);
      }
    }
    await this.loansRepository.remove(loan);
    return { message: 'Peminjaman berhasil dihapus' };
  }
}
