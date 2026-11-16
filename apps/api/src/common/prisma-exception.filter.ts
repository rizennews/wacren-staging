import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { Prisma } from '@prisma/client';

@Catch(Prisma.PrismaClientKnownRequestError, Prisma.PrismaClientValidationError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(e: any, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    let status = HttpStatus.BAD_REQUEST, message = 'Invalid request';
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === 'P2002') { status = HttpStatus.CONFLICT; message = `Already exists (${(e.meta?.target as string[] | undefined)?.join(', ') ?? 'unique constraint'})`; }
      else if (e.code === 'P2025') { status = HttpStatus.NOT_FOUND; message = 'Not found'; }
      else if (e.code === 'P2003') { message = 'Related record does not exist or is still in use'; }
      else message = `Database error (${e.code})`;
    } else {
      message = 'Invalid or unknown field in request body: ' + String(e.message).split('\n').filter(Boolean).pop();
    }
    res.status(status).json({ statusCode: status, message, error: HttpStatus[status] });
  }
}
