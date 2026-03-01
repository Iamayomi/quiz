import {
  AdminCreateSubjectUseCase,
  GetAllSubjectsUseCase,
  GetSubjectUseCase,
  AdminUpdateSubjectUseCase,
  AdminDeleteSubjectUseCase,
} from "@/domain/subject/use-cases";
import { Message, RequireRoles, Role } from "@/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { BearerTokenGuard, RolesGuard } from "@/infrastructure/auth";
import {
  AdminCreateSubjectDto,
  AdminUpdateSubjectDto,
  GetSubjectDto,
  AdminDeleteSubjectDto,
  GetSubjectsDto,
} from "../dto";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";

@ApiTags("Subject")
@Controller({ path: "subject", version: "1" })
@ApiBearerAuth("JWT-auth")
export class SubjectController {
  constructor(
    private readonly adminCreateSubjectUseCase: AdminCreateSubjectUseCase,
    private readonly getAllSubjectsUseCase: GetAllSubjectsUseCase,
    private readonly getSubjectUseCase: GetSubjectUseCase,
    private readonly adminUpdateSubjectUseCase: AdminUpdateSubjectUseCase,
    private readonly adminDeleteSubjectUseCase: AdminDeleteSubjectUseCase
  ) { }

  @Message("Subject created successfully")
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) Create a new subject",
    description: "Allows an admin to create a new subject in the system.",
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "Subject created successfully",
  })
  async createSubject(
    @Body() adminCreateSubjectDto: AdminCreateSubjectDto
  ): Promise<any> {
    return await this.adminCreateSubjectUseCase.execute(adminCreateSubjectDto);
  }

  @Message("Subjects fetched successfully")
  @Get()
  @HttpCode(HttpStatus.OK)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "Get all subjects",
    description: "Allows an user to retrieve all subjects (paginated).",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Subjects fetched successfully",
  })
  async getAllSubjects(@Query() query: GetSubjectsDto): Promise<any> {
    return await this.getAllSubjectsUseCase.execute(query);
  }

  @Message("Subject fetched successfully")
  @Get(":subject_id")
  @HttpCode(HttpStatus.OK)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "  Get a single subject",
    description: "Allows an user to retrieve a single subject by ID.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Subject fetched successfully",
  })
  async getSubject(@Param() payload: GetSubjectDto): Promise<any> {
    return await this.getSubjectUseCase.execute(payload);
  }

  @Message("Subject updated successfully")
  @Patch(":subject_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) Update a subject",
    description: "Allows an admin to update a subject's details.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Subject updated successfully",
  })
  async updateSubject(
    @Body() adminUpdateSubjectDto: AdminUpdateSubjectDto
  ): Promise<any> {
    return await this.adminUpdateSubjectUseCase.execute(adminUpdateSubjectDto);
  }

  @Message("Subject deleted successfully")
  @Delete(":subject_id")
  @HttpCode(HttpStatus.OK)
  @RequireRoles(Role.ADMIN, Role.SYSTEM_ADMIN)
  @UseGuards(BearerTokenGuard, RolesGuard)
  @ApiOperation({
    summary: "(Admin) Delete a subject",
    description: "Allows an admin to delete a subject.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Subject deleted successfully",
  })
  async deleteSubject(@Param() payload: AdminDeleteSubjectDto): Promise<any> {
    return await this.adminDeleteSubjectUseCase.execute(payload);
  }
}
