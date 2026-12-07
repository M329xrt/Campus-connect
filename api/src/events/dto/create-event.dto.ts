import { IsDateString, IsInt, IsString, Matches, MaxLength, Min } from 'class-validator';
export class CreateEventDto {
 @IsString() @MaxLength(150) title: string;
 @IsString() @MaxLength(5000) description: string;
 @IsString() @MaxLength(80) category: string;
 @IsString() @MaxLength(200) venue: string;
 @IsDateString() date: string;
 @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {message:'startTime must use HH:mm (24-hour) format.'}) startTime: string;
 @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {message:'endTime must use HH:mm (24-hour) format.'}) endTime: string;
 @IsInt() @Min(1) capacity: number;
}
