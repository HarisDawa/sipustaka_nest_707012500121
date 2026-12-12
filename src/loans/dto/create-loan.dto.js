import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, Min } from 'class-validator';

export class CreateLoanDto {
  @Type(() => Number)
  @IsInt({ message: 'ID buku harus berupa angka bulat' })
  @Min(1, { message: 'ID buku tidak valid' })
  book_id;

  @IsDateString({}, { message: 'Tanggal pinjam harus berformat YYYY-MM-DD' })
  tanggal_pinjam;

  @IsOptional()
  @IsDateString({}, { message: 'Tanggal kembali harus berformat YYYY-MM-DD' })
  tanggal_kembali;
}
