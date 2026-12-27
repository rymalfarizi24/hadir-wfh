import { Module } from '@nestjs/common';
import { EmployeeController } from './employee.controller.js';
import { EmployeePolicy } from './employee.policy.js';
import { EmployeeRepository } from './employee.repository.js';
import { EmployeeService } from './employee.service.js';

@Module({
  controllers: [EmployeeController],
  providers: [EmployeeService, EmployeeRepository, EmployeePolicy],
})
export class EmployeeModule {}
