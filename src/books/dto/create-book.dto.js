import { Transform, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

export class CreateBookDto {
  @Transform(trim)
  @IsString({ message: 'Judul buku harus berupa teks' })
  @IsNotEmpty({ message: 'Judul buku wajib diisi' })
  @MaxLength(200, { message: 'Judul buku maksimal 200 karakter' })
  judul;

  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(150, { message: 'Penulis maksimal 150 karakter' })
  penulis;

  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(150, { message: 'Penerbit maksimal 150 karakter' })
  penerbit;

  @Type(() => Number)
  @IsInt({ message: 'Tahun terbit harus berupa angka bulat' })
  @Min(1900, { message: 'Tahun terbit minimal 1900' })
  @Max(2100, { message: 'Tahun terbit maksimal 2100' })
  tahun_terbit;

  @Type(() => Number)
  @IsInt({ message: 'Stok harus berupa angka bulat' })
  @Min(0, { message: 'Stok minimal 0' })
  stok;
}
