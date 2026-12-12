import { IsDateString, IsIn, IsOptional } from 'class-validator';

export class UpdateLoanDto {
  @IsOptional()
  @IsIn(['Dipinjam', 'Dikembalikan'], {
    message: 'Status harus bernilai Dipinjam atau Dikembalikan',
  })
  status;

  @IsOptional()
  @IsDateString({}, { message: 'Tanggal kembali harus berformat YYYY-MM-DD' })
  tanggal_kembali;
}
