import {
  ApiProperty,
  ApiPropertyOptional,
  getSchemaPath,
} from "@nestjs/swagger";

export class ApiResponseDto<T> {
  @ApiProperty({ example: 200 })
  statusCode: number;

  @ApiProperty({ example: "Success" })
  message: string;

  @ApiProperty({ type: String, format: "date-time" })
  timestamp: string;

  @ApiProperty({ example: "/api/v1/resource" })
  path: string;

  @ApiPropertyOptional({
    description: "Request correlation ID",
    example: "9f4b3d8e-2b7a-4e0f-9b2e-2d9b3f9b7c2a",
  })
  requestId?: string;

  @ApiProperty({ nullable: true })
  data: T;
}

export const apiResponseSchema = (
  dataType?: any,
  options?: { isArray?: boolean }
) => {
  const dataSchema = dataType
    ? options?.isArray
      ? { type: "array", items: { $ref: getSchemaPath(dataType) } }
      : { $ref: getSchemaPath(dataType) }
    : { type: "object" };

  return {
    allOf: [
      { $ref: getSchemaPath(ApiResponseDto) },
      { properties: { data: dataSchema } },
    ],
  };
};
