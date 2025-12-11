import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status: number;
    let message: any;

    if (exception instanceof HttpException) {
      // Handle known HTTP exceptions
      status = exception.getStatus();
      const res = exception.getResponse();
      message =
        typeof res === 'string'
          ? { message: res }
          : (res as object);
    } else {
      // Handle unexpected errors
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = { message: 'Internal server error' };
      this.logger.error(
        `Unexpected error: ${exception}`,
        (exception as any)?.stack,
      );
    }

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      ...message,
    };

    response.status(status).json(errorResponse);
  }
}

// import {
//   ArgumentsHost,
//   Catch,
//   HttpException,
//   HttpStatus,
// } from '@nestjs/common';
// import { BaseExceptionFilter } from '@nestjs/core';
// import { Response } from 'express';
// import { Error } from 'mongoose';
// import { MongoServerError } from 'mongodb';

// type TAppErrorResponse = {
//   statusCode: number;
//   response: string | object;
//   timestamp: string;
// };

// @Catch()
// export class AllExceptionsFilter extends BaseExceptionFilter {
//   catch(exception: unknown, host: ArgumentsHost): void {
//     const ctx = host.switchToHttp();
//     const response = ctx.getResponse<Response>();

//     const errorResponse: TAppErrorResponse = {
//       statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
//       response: 'Something Unexpected happened. Please Try Again.',
//       timestamp: new Date().toISOString(),
//     };

//     if (exception instanceof HttpException) {
//       errorResponse.statusCode = exception.getStatus();
//       errorResponse.response = exception.getResponse();
//     }

//     if (exception instanceof Error.ValidationError) {
//       errorResponse.statusCode = HttpStatus.UNPROCESSABLE_ENTITY;
//       errorResponse.response =
//         exception.message || 'Validation failed, try again.';
//     }

//     if (exception instanceof Error.DocumentNotFoundError) {
//       errorResponse.statusCode = HttpStatus.NOT_FOUND;
//       errorResponse.response = exception.message;
//     }

//     if (exception instanceof MongoServerError && exception.code === 11000) {
//       errorResponse.statusCode = HttpStatus.CONFLICT;
//       errorResponse.response = 'Unique index: Record exists.';
//     }

//     response.status(errorResponse.statusCode).json(errorResponse);

//     super.catch(exception, host);
//   }
// }
