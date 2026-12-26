import * as runtime from "@prisma/client/runtime/index-browser";
export const Decimal = runtime.Decimal;
export const NullTypes = {
    DbNull: runtime.NullTypes.DbNull,
    JsonNull: runtime.NullTypes.JsonNull,
    AnyNull: runtime.NullTypes.AnyNull,
};
export const DbNull = runtime.DbNull;
export const JsonNull = runtime.JsonNull;
export const AnyNull = runtime.AnyNull;
export const ModelName = {
    Employee: 'Employee',
    Attendance: 'Attendance'
};
export const TransactionIsolationLevel = runtime.makeStrictEnum({
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
});
export const EmployeeScalarFieldEnum = {
    id: 'id',
    nik: 'nik',
    name: 'name',
    email: 'email',
    passwordHash: 'passwordHash',
    role: 'role',
    department: 'department',
    position: 'position',
    isActive: 'isActive',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const AttendanceScalarFieldEnum = {
    id: 'id',
    employeeId: 'employeeId',
    workDate: 'workDate',
    type: 'type',
    submittedAt: 'submittedAt',
    photoPath: 'photoPath'
};
export const SortOrder = {
    asc: 'asc',
    desc: 'desc'
};
export const NullsOrder = {
    first: 'first',
    last: 'last'
};
export const EmployeeOrderByRelevanceFieldEnum = {
    nik: 'nik',
    name: 'name',
    email: 'email',
    passwordHash: 'passwordHash',
    department: 'department',
    position: 'position'
};
export const AttendanceOrderByRelevanceFieldEnum = {
    photoPath: 'photoPath'
};
//# sourceMappingURL=prismaNamespaceBrowser.js.map