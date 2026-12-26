export declare const Role: {
    readonly EMPLOYEE: "EMPLOYEE";
    readonly HRD: "HRD";
};
export type Role = (typeof Role)[keyof typeof Role];
export declare const AttendanceType: {
    readonly IN: "IN";
    readonly OUT: "OUT";
};
export type AttendanceType = (typeof AttendanceType)[keyof typeof AttendanceType];
