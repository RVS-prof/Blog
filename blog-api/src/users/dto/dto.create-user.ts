import { ApiProperty } from "@nestjs/swagger"
import { IsEmail, IsString, Length } from "class-validator"

export class  CreateUserDto {
  @IsString({message: 'Должно быть строкой'})
  @IsEmail({},{message:'Некорректный email'})
  @ApiProperty({example:'test@mail.ru', description:'Почтовый адрес'})
  readonly email: string
  @IsString({message: 'Должно быть строкой'})
  @Length(4,16, {message:'Не меньше 4 и не более 16 символов'})
  @ApiProperty({example:'666999', description:'Пароль'})
  readonly password: string
  @ApiProperty({example:'El', description:'Имя'})
  readonly firstName: string
  @ApiProperty({example:'Primo', description:'Фамилия'})
  readonly lastName: string 
}

export class ArcvhiveUSerDto {
  readonly isDeleted: boolean
}