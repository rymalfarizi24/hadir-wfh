import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { z } from 'zod';
import type { EmployeeRecord } from './employee.repository.js';
import { EmployeePolicy } from './employee.policy.js';
import type {
  CreateEmployeeInput,
  SearchEmployeesInput,
  UpdateEmployeeInput,
} from './employee.schemas.js';
import {
  createEmployeeSchema,
  searchEmployeesSchema,
  updateEmployeeSchema,
} from './employee.schemas.js';
import { EmployeeService } from './employee.service.js';

const idSchema = z.coerce.number().int().positive();

@Controller('employees')
export class EmployeeController {
  constructor(private readonly employees: EmployeeService) {}

  @Get()
  @Can(EmployeePolicy, 'manage')
  list(
    @Query({ schema: searchEmployeesSchema }) query: SearchEmployeesInput,
  ): Promise<EmployeeRecord[]> {
    return this.employees.list(query.search);
  }

  @Get(':id')
  @Can(EmployeePolicy, 'manage')
  get(@Param('id', { schema: idSchema }) id: number): Promise<EmployeeRecord> {
    return this.employees.get(id);
  }

  @Post()
  @Can(EmployeePolicy, 'manage')
  create(
    @Body({ schema: createEmployeeSchema }) body: CreateEmployeeInput,
  ): Promise<EmployeeRecord> {
    return this.employees.create(body);
  }

  @Patch(':id')
  @Can(EmployeePolicy, 'manage')
  update(
    @Param('id', { schema: idSchema }) id: number,
    @Body({ schema: updateEmployeeSchema }) body: UpdateEmployeeInput,
  ): Promise<EmployeeRecord> {
    return this.employees.update(id, body);
  }
}
