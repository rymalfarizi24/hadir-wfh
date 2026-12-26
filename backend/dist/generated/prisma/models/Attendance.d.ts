import type * as runtime from "@prisma/client/runtime/client";
import type * as $Enums from "../enums.js";
import type * as Prisma from "../internal/prismaNamespace.js";
export type AttendanceModel = runtime.Types.Result.DefaultSelection<Prisma.$AttendancePayload>;
export type AggregateAttendance = {
    _count: AttendanceCountAggregateOutputType | null;
    _avg: AttendanceAvgAggregateOutputType | null;
    _sum: AttendanceSumAggregateOutputType | null;
    _min: AttendanceMinAggregateOutputType | null;
    _max: AttendanceMaxAggregateOutputType | null;
};
export type AttendanceAvgAggregateOutputType = {
    id: number | null;
    employeeId: number | null;
};
export type AttendanceSumAggregateOutputType = {
    id: number | null;
    employeeId: number | null;
};
export type AttendanceMinAggregateOutputType = {
    id: number | null;
    employeeId: number | null;
    workDate: Date | null;
    type: $Enums.AttendanceType | null;
    submittedAt: Date | null;
    photoPath: string | null;
};
export type AttendanceMaxAggregateOutputType = {
    id: number | null;
    employeeId: number | null;
    workDate: Date | null;
    type: $Enums.AttendanceType | null;
    submittedAt: Date | null;
    photoPath: string | null;
};
export type AttendanceCountAggregateOutputType = {
    id: number;
    employeeId: number;
    workDate: number;
    type: number;
    submittedAt: number;
    photoPath: number;
    _all: number;
};
export type AttendanceAvgAggregateInputType = {
    id?: true;
    employeeId?: true;
};
export type AttendanceSumAggregateInputType = {
    id?: true;
    employeeId?: true;
};
export type AttendanceMinAggregateInputType = {
    id?: true;
    employeeId?: true;
    workDate?: true;
    type?: true;
    submittedAt?: true;
    photoPath?: true;
};
export type AttendanceMaxAggregateInputType = {
    id?: true;
    employeeId?: true;
    workDate?: true;
    type?: true;
    submittedAt?: true;
    photoPath?: true;
};
export type AttendanceCountAggregateInputType = {
    id?: true;
    employeeId?: true;
    workDate?: true;
    type?: true;
    submittedAt?: true;
    photoPath?: true;
    _all?: true;
};
export type AttendanceAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AttendanceWhereInput;
    orderBy?: Prisma.AttendanceOrderByWithRelationInput | Prisma.AttendanceOrderByWithRelationInput[];
    cursor?: Prisma.AttendanceWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | AttendanceCountAggregateInputType;
    _avg?: AttendanceAvgAggregateInputType;
    _sum?: AttendanceSumAggregateInputType;
    _min?: AttendanceMinAggregateInputType;
    _max?: AttendanceMaxAggregateInputType;
};
export type GetAttendanceAggregateType<T extends AttendanceAggregateArgs> = {
    [P in keyof T & keyof AggregateAttendance]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateAttendance[P]> : Prisma.GetScalarType<T[P], AggregateAttendance[P]>;
};
export type AttendanceGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AttendanceWhereInput;
    orderBy?: Prisma.AttendanceOrderByWithAggregationInput | Prisma.AttendanceOrderByWithAggregationInput[];
    by: Prisma.AttendanceScalarFieldEnum[] | Prisma.AttendanceScalarFieldEnum;
    having?: Prisma.AttendanceScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: AttendanceCountAggregateInputType | true;
    _avg?: AttendanceAvgAggregateInputType;
    _sum?: AttendanceSumAggregateInputType;
    _min?: AttendanceMinAggregateInputType;
    _max?: AttendanceMaxAggregateInputType;
};
export type AttendanceGroupByOutputType = {
    id: number;
    employeeId: number;
    workDate: Date;
    type: $Enums.AttendanceType;
    submittedAt: Date;
    photoPath: string;
    _count: AttendanceCountAggregateOutputType | null;
    _avg: AttendanceAvgAggregateOutputType | null;
    _sum: AttendanceSumAggregateOutputType | null;
    _min: AttendanceMinAggregateOutputType | null;
    _max: AttendanceMaxAggregateOutputType | null;
};
export type GetAttendanceGroupByPayload<T extends AttendanceGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<AttendanceGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof AttendanceGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], AttendanceGroupByOutputType[P]> : Prisma.GetScalarType<T[P], AttendanceGroupByOutputType[P]>;
}>>;
export type AttendanceWhereInput = {
    AND?: Prisma.AttendanceWhereInput | Prisma.AttendanceWhereInput[];
    OR?: Prisma.AttendanceWhereInput[];
    NOT?: Prisma.AttendanceWhereInput | Prisma.AttendanceWhereInput[];
    id?: Prisma.IntFilter<"Attendance"> | number;
    employeeId?: Prisma.IntFilter<"Attendance"> | number;
    workDate?: Prisma.DateTimeFilter<"Attendance"> | Date | string;
    type?: Prisma.EnumAttendanceTypeFilter<"Attendance"> | $Enums.AttendanceType;
    submittedAt?: Prisma.DateTimeFilter<"Attendance"> | Date | string;
    photoPath?: Prisma.StringFilter<"Attendance"> | string;
    employee?: Prisma.XOR<Prisma.EmployeeScalarRelationFilter, Prisma.EmployeeWhereInput>;
};
export type AttendanceOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    workDate?: Prisma.SortOrder;
    type?: Prisma.SortOrder;
    submittedAt?: Prisma.SortOrder;
    photoPath?: Prisma.SortOrder;
    employee?: Prisma.EmployeeOrderByWithRelationInput;
    _relevance?: Prisma.AttendanceOrderByRelevanceInput;
};
export type AttendanceWhereUniqueInput = Prisma.AtLeast<{
    id?: number;
    employeeId_workDate_type?: Prisma.AttendanceEmployeeIdWorkDateTypeCompoundUniqueInput;
    AND?: Prisma.AttendanceWhereInput | Prisma.AttendanceWhereInput[];
    OR?: Prisma.AttendanceWhereInput[];
    NOT?: Prisma.AttendanceWhereInput | Prisma.AttendanceWhereInput[];
    employeeId?: Prisma.IntFilter<"Attendance"> | number;
    workDate?: Prisma.DateTimeFilter<"Attendance"> | Date | string;
    type?: Prisma.EnumAttendanceTypeFilter<"Attendance"> | $Enums.AttendanceType;
    submittedAt?: Prisma.DateTimeFilter<"Attendance"> | Date | string;
    photoPath?: Prisma.StringFilter<"Attendance"> | string;
    employee?: Prisma.XOR<Prisma.EmployeeScalarRelationFilter, Prisma.EmployeeWhereInput>;
}, "id" | "employeeId_workDate_type">;
export type AttendanceOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    workDate?: Prisma.SortOrder;
    type?: Prisma.SortOrder;
    submittedAt?: Prisma.SortOrder;
    photoPath?: Prisma.SortOrder;
    _count?: Prisma.AttendanceCountOrderByAggregateInput;
    _avg?: Prisma.AttendanceAvgOrderByAggregateInput;
    _max?: Prisma.AttendanceMaxOrderByAggregateInput;
    _min?: Prisma.AttendanceMinOrderByAggregateInput;
    _sum?: Prisma.AttendanceSumOrderByAggregateInput;
};
export type AttendanceScalarWhereWithAggregatesInput = {
    AND?: Prisma.AttendanceScalarWhereWithAggregatesInput | Prisma.AttendanceScalarWhereWithAggregatesInput[];
    OR?: Prisma.AttendanceScalarWhereWithAggregatesInput[];
    NOT?: Prisma.AttendanceScalarWhereWithAggregatesInput | Prisma.AttendanceScalarWhereWithAggregatesInput[];
    id?: Prisma.IntWithAggregatesFilter<"Attendance"> | number;
    employeeId?: Prisma.IntWithAggregatesFilter<"Attendance"> | number;
    workDate?: Prisma.DateTimeWithAggregatesFilter<"Attendance"> | Date | string;
    type?: Prisma.EnumAttendanceTypeWithAggregatesFilter<"Attendance"> | $Enums.AttendanceType;
    submittedAt?: Prisma.DateTimeWithAggregatesFilter<"Attendance"> | Date | string;
    photoPath?: Prisma.StringWithAggregatesFilter<"Attendance"> | string;
};
export type AttendanceCreateInput = {
    workDate: Date | string;
    type: $Enums.AttendanceType;
    submittedAt?: Date | string;
    photoPath: string;
    employee: Prisma.EmployeeCreateNestedOneWithoutAttendancesInput;
};
export type AttendanceUncheckedCreateInput = {
    id?: number;
    employeeId: number;
    workDate: Date | string;
    type: $Enums.AttendanceType;
    submittedAt?: Date | string;
    photoPath: string;
};
export type AttendanceUpdateInput = {
    workDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    type?: Prisma.EnumAttendanceTypeFieldUpdateOperationsInput | $Enums.AttendanceType;
    submittedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    photoPath?: Prisma.StringFieldUpdateOperationsInput | string;
    employee?: Prisma.EmployeeUpdateOneRequiredWithoutAttendancesNestedInput;
};
export type AttendanceUncheckedUpdateInput = {
    id?: Prisma.IntFieldUpdateOperationsInput | number;
    employeeId?: Prisma.IntFieldUpdateOperationsInput | number;
    workDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    type?: Prisma.EnumAttendanceTypeFieldUpdateOperationsInput | $Enums.AttendanceType;
    submittedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    photoPath?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type AttendanceCreateManyInput = {
    id?: number;
    employeeId: number;
    workDate: Date | string;
    type: $Enums.AttendanceType;
    submittedAt?: Date | string;
    photoPath: string;
};
export type AttendanceUpdateManyMutationInput = {
    workDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    type?: Prisma.EnumAttendanceTypeFieldUpdateOperationsInput | $Enums.AttendanceType;
    submittedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    photoPath?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type AttendanceUncheckedUpdateManyInput = {
    id?: Prisma.IntFieldUpdateOperationsInput | number;
    employeeId?: Prisma.IntFieldUpdateOperationsInput | number;
    workDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    type?: Prisma.EnumAttendanceTypeFieldUpdateOperationsInput | $Enums.AttendanceType;
    submittedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    photoPath?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type AttendanceListRelationFilter = {
    every?: Prisma.AttendanceWhereInput;
    some?: Prisma.AttendanceWhereInput;
    none?: Prisma.AttendanceWhereInput;
};
export type AttendanceOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type AttendanceOrderByRelevanceInput = {
    fields: Prisma.AttendanceOrderByRelevanceFieldEnum | Prisma.AttendanceOrderByRelevanceFieldEnum[];
    sort: Prisma.SortOrder;
    search: string;
};
export type AttendanceEmployeeIdWorkDateTypeCompoundUniqueInput = {
    employeeId: number;
    workDate: Date | string;
    type: $Enums.AttendanceType;
};
export type AttendanceCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    workDate?: Prisma.SortOrder;
    type?: Prisma.SortOrder;
    submittedAt?: Prisma.SortOrder;
    photoPath?: Prisma.SortOrder;
};
export type AttendanceAvgOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
};
export type AttendanceMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    workDate?: Prisma.SortOrder;
    type?: Prisma.SortOrder;
    submittedAt?: Prisma.SortOrder;
    photoPath?: Prisma.SortOrder;
};
export type AttendanceMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
    workDate?: Prisma.SortOrder;
    type?: Prisma.SortOrder;
    submittedAt?: Prisma.SortOrder;
    photoPath?: Prisma.SortOrder;
};
export type AttendanceSumOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    employeeId?: Prisma.SortOrder;
};
export type AttendanceCreateNestedManyWithoutEmployeeInput = {
    create?: Prisma.XOR<Prisma.AttendanceCreateWithoutEmployeeInput, Prisma.AttendanceUncheckedCreateWithoutEmployeeInput> | Prisma.AttendanceCreateWithoutEmployeeInput[] | Prisma.AttendanceUncheckedCreateWithoutEmployeeInput[];
    connectOrCreate?: Prisma.AttendanceCreateOrConnectWithoutEmployeeInput | Prisma.AttendanceCreateOrConnectWithoutEmployeeInput[];
    createMany?: Prisma.AttendanceCreateManyEmployeeInputEnvelope;
    connect?: Prisma.AttendanceWhereUniqueInput | Prisma.AttendanceWhereUniqueInput[];
};
export type AttendanceUncheckedCreateNestedManyWithoutEmployeeInput = {
    create?: Prisma.XOR<Prisma.AttendanceCreateWithoutEmployeeInput, Prisma.AttendanceUncheckedCreateWithoutEmployeeInput> | Prisma.AttendanceCreateWithoutEmployeeInput[] | Prisma.AttendanceUncheckedCreateWithoutEmployeeInput[];
    connectOrCreate?: Prisma.AttendanceCreateOrConnectWithoutEmployeeInput | Prisma.AttendanceCreateOrConnectWithoutEmployeeInput[];
    createMany?: Prisma.AttendanceCreateManyEmployeeInputEnvelope;
    connect?: Prisma.AttendanceWhereUniqueInput | Prisma.AttendanceWhereUniqueInput[];
};
export type AttendanceUpdateManyWithoutEmployeeNestedInput = {
    create?: Prisma.XOR<Prisma.AttendanceCreateWithoutEmployeeInput, Prisma.AttendanceUncheckedCreateWithoutEmployeeInput> | Prisma.AttendanceCreateWithoutEmployeeInput[] | Prisma.AttendanceUncheckedCreateWithoutEmployeeInput[];
    connectOrCreate?: Prisma.AttendanceCreateOrConnectWithoutEmployeeInput | Prisma.AttendanceCreateOrConnectWithoutEmployeeInput[];
    upsert?: Prisma.AttendanceUpsertWithWhereUniqueWithoutEmployeeInput | Prisma.AttendanceUpsertWithWhereUniqueWithoutEmployeeInput[];
    createMany?: Prisma.AttendanceCreateManyEmployeeInputEnvelope;
    set?: Prisma.AttendanceWhereUniqueInput | Prisma.AttendanceWhereUniqueInput[];
    disconnect?: Prisma.AttendanceWhereUniqueInput | Prisma.AttendanceWhereUniqueInput[];
    delete?: Prisma.AttendanceWhereUniqueInput | Prisma.AttendanceWhereUniqueInput[];
    connect?: Prisma.AttendanceWhereUniqueInput | Prisma.AttendanceWhereUniqueInput[];
    update?: Prisma.AttendanceUpdateWithWhereUniqueWithoutEmployeeInput | Prisma.AttendanceUpdateWithWhereUniqueWithoutEmployeeInput[];
    updateMany?: Prisma.AttendanceUpdateManyWithWhereWithoutEmployeeInput | Prisma.AttendanceUpdateManyWithWhereWithoutEmployeeInput[];
    deleteMany?: Prisma.AttendanceScalarWhereInput | Prisma.AttendanceScalarWhereInput[];
};
export type AttendanceUncheckedUpdateManyWithoutEmployeeNestedInput = {
    create?: Prisma.XOR<Prisma.AttendanceCreateWithoutEmployeeInput, Prisma.AttendanceUncheckedCreateWithoutEmployeeInput> | Prisma.AttendanceCreateWithoutEmployeeInput[] | Prisma.AttendanceUncheckedCreateWithoutEmployeeInput[];
    connectOrCreate?: Prisma.AttendanceCreateOrConnectWithoutEmployeeInput | Prisma.AttendanceCreateOrConnectWithoutEmployeeInput[];
    upsert?: Prisma.AttendanceUpsertWithWhereUniqueWithoutEmployeeInput | Prisma.AttendanceUpsertWithWhereUniqueWithoutEmployeeInput[];
    createMany?: Prisma.AttendanceCreateManyEmployeeInputEnvelope;
    set?: Prisma.AttendanceWhereUniqueInput | Prisma.AttendanceWhereUniqueInput[];
    disconnect?: Prisma.AttendanceWhereUniqueInput | Prisma.AttendanceWhereUniqueInput[];
    delete?: Prisma.AttendanceWhereUniqueInput | Prisma.AttendanceWhereUniqueInput[];
    connect?: Prisma.AttendanceWhereUniqueInput | Prisma.AttendanceWhereUniqueInput[];
    update?: Prisma.AttendanceUpdateWithWhereUniqueWithoutEmployeeInput | Prisma.AttendanceUpdateWithWhereUniqueWithoutEmployeeInput[];
    updateMany?: Prisma.AttendanceUpdateManyWithWhereWithoutEmployeeInput | Prisma.AttendanceUpdateManyWithWhereWithoutEmployeeInput[];
    deleteMany?: Prisma.AttendanceScalarWhereInput | Prisma.AttendanceScalarWhereInput[];
};
export type EnumAttendanceTypeFieldUpdateOperationsInput = {
    set?: $Enums.AttendanceType;
};
export type AttendanceCreateWithoutEmployeeInput = {
    workDate: Date | string;
    type: $Enums.AttendanceType;
    submittedAt?: Date | string;
    photoPath: string;
};
export type AttendanceUncheckedCreateWithoutEmployeeInput = {
    id?: number;
    workDate: Date | string;
    type: $Enums.AttendanceType;
    submittedAt?: Date | string;
    photoPath: string;
};
export type AttendanceCreateOrConnectWithoutEmployeeInput = {
    where: Prisma.AttendanceWhereUniqueInput;
    create: Prisma.XOR<Prisma.AttendanceCreateWithoutEmployeeInput, Prisma.AttendanceUncheckedCreateWithoutEmployeeInput>;
};
export type AttendanceCreateManyEmployeeInputEnvelope = {
    data: Prisma.AttendanceCreateManyEmployeeInput | Prisma.AttendanceCreateManyEmployeeInput[];
    skipDuplicates?: boolean;
};
export type AttendanceUpsertWithWhereUniqueWithoutEmployeeInput = {
    where: Prisma.AttendanceWhereUniqueInput;
    update: Prisma.XOR<Prisma.AttendanceUpdateWithoutEmployeeInput, Prisma.AttendanceUncheckedUpdateWithoutEmployeeInput>;
    create: Prisma.XOR<Prisma.AttendanceCreateWithoutEmployeeInput, Prisma.AttendanceUncheckedCreateWithoutEmployeeInput>;
};
export type AttendanceUpdateWithWhereUniqueWithoutEmployeeInput = {
    where: Prisma.AttendanceWhereUniqueInput;
    data: Prisma.XOR<Prisma.AttendanceUpdateWithoutEmployeeInput, Prisma.AttendanceUncheckedUpdateWithoutEmployeeInput>;
};
export type AttendanceUpdateManyWithWhereWithoutEmployeeInput = {
    where: Prisma.AttendanceScalarWhereInput;
    data: Prisma.XOR<Prisma.AttendanceUpdateManyMutationInput, Prisma.AttendanceUncheckedUpdateManyWithoutEmployeeInput>;
};
export type AttendanceScalarWhereInput = {
    AND?: Prisma.AttendanceScalarWhereInput | Prisma.AttendanceScalarWhereInput[];
    OR?: Prisma.AttendanceScalarWhereInput[];
    NOT?: Prisma.AttendanceScalarWhereInput | Prisma.AttendanceScalarWhereInput[];
    id?: Prisma.IntFilter<"Attendance"> | number;
    employeeId?: Prisma.IntFilter<"Attendance"> | number;
    workDate?: Prisma.DateTimeFilter<"Attendance"> | Date | string;
    type?: Prisma.EnumAttendanceTypeFilter<"Attendance"> | $Enums.AttendanceType;
    submittedAt?: Prisma.DateTimeFilter<"Attendance"> | Date | string;
    photoPath?: Prisma.StringFilter<"Attendance"> | string;
};
export type AttendanceCreateManyEmployeeInput = {
    id?: number;
    workDate: Date | string;
    type: $Enums.AttendanceType;
    submittedAt?: Date | string;
    photoPath: string;
};
export type AttendanceUpdateWithoutEmployeeInput = {
    workDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    type?: Prisma.EnumAttendanceTypeFieldUpdateOperationsInput | $Enums.AttendanceType;
    submittedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    photoPath?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type AttendanceUncheckedUpdateWithoutEmployeeInput = {
    id?: Prisma.IntFieldUpdateOperationsInput | number;
    workDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    type?: Prisma.EnumAttendanceTypeFieldUpdateOperationsInput | $Enums.AttendanceType;
    submittedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    photoPath?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type AttendanceUncheckedUpdateManyWithoutEmployeeInput = {
    id?: Prisma.IntFieldUpdateOperationsInput | number;
    workDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    type?: Prisma.EnumAttendanceTypeFieldUpdateOperationsInput | $Enums.AttendanceType;
    submittedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    photoPath?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type AttendanceSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    employeeId?: boolean;
    workDate?: boolean;
    type?: boolean;
    submittedAt?: boolean;
    photoPath?: boolean;
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["attendance"]>;
export type AttendanceSelectScalar = {
    id?: boolean;
    employeeId?: boolean;
    workDate?: boolean;
    type?: boolean;
    submittedAt?: boolean;
    photoPath?: boolean;
};
export type AttendanceOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "employeeId" | "workDate" | "type" | "submittedAt" | "photoPath", ExtArgs["result"]["attendance"]>;
export type AttendanceInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    employee?: boolean | Prisma.EmployeeDefaultArgs<ExtArgs>;
};
export type $AttendancePayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Attendance";
    objects: {
        employee: Prisma.$EmployeePayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: number;
        employeeId: number;
        workDate: Date;
        type: $Enums.AttendanceType;
        submittedAt: Date;
        photoPath: string;
    }, ExtArgs["result"]["attendance"]>;
    composites: {};
};
export type AttendanceGetPayload<S extends boolean | null | undefined | AttendanceDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$AttendancePayload, S>;
export type AttendanceCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<AttendanceFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: AttendanceCountAggregateInputType | true;
};
export interface AttendanceDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Attendance'];
        meta: {
            name: 'Attendance';
        };
    };
    findUnique<T extends AttendanceFindUniqueArgs>(args: Prisma.SelectSubset<T, AttendanceFindUniqueArgs<ExtArgs>>): Prisma.Prisma__AttendanceClient<runtime.Types.Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends AttendanceFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, AttendanceFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__AttendanceClient<runtime.Types.Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends AttendanceFindFirstArgs>(args?: Prisma.SelectSubset<T, AttendanceFindFirstArgs<ExtArgs>>): Prisma.Prisma__AttendanceClient<runtime.Types.Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends AttendanceFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, AttendanceFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__AttendanceClient<runtime.Types.Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends AttendanceFindManyArgs>(args?: Prisma.SelectSubset<T, AttendanceFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends AttendanceCreateArgs>(args: Prisma.SelectSubset<T, AttendanceCreateArgs<ExtArgs>>): Prisma.Prisma__AttendanceClient<runtime.Types.Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends AttendanceCreateManyArgs>(args?: Prisma.SelectSubset<T, AttendanceCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    delete<T extends AttendanceDeleteArgs>(args: Prisma.SelectSubset<T, AttendanceDeleteArgs<ExtArgs>>): Prisma.Prisma__AttendanceClient<runtime.Types.Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends AttendanceUpdateArgs>(args: Prisma.SelectSubset<T, AttendanceUpdateArgs<ExtArgs>>): Prisma.Prisma__AttendanceClient<runtime.Types.Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends AttendanceDeleteManyArgs>(args?: Prisma.SelectSubset<T, AttendanceDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends AttendanceUpdateManyArgs>(args: Prisma.SelectSubset<T, AttendanceUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    upsert<T extends AttendanceUpsertArgs>(args: Prisma.SelectSubset<T, AttendanceUpsertArgs<ExtArgs>>): Prisma.Prisma__AttendanceClient<runtime.Types.Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends AttendanceCountArgs>(args?: Prisma.Subset<T, AttendanceCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], AttendanceCountAggregateOutputType> : number>;
    aggregate<T extends AttendanceAggregateArgs>(args: Prisma.Subset<T, AttendanceAggregateArgs>): Prisma.PrismaPromise<GetAttendanceAggregateType<T>>;
    groupBy<T extends AttendanceGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: AttendanceGroupByArgs['orderBy'];
    } : {
        orderBy?: AttendanceGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, AttendanceGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetAttendanceGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: AttendanceFieldRefs;
}
export interface Prisma__AttendanceClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    employee<T extends Prisma.EmployeeDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.EmployeeDefaultArgs<ExtArgs>>): Prisma.Prisma__EmployeeClient<runtime.Types.Result.GetResult<Prisma.$EmployeePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface AttendanceFieldRefs {
    readonly id: Prisma.FieldRef<"Attendance", 'Int'>;
    readonly employeeId: Prisma.FieldRef<"Attendance", 'Int'>;
    readonly workDate: Prisma.FieldRef<"Attendance", 'DateTime'>;
    readonly type: Prisma.FieldRef<"Attendance", 'AttendanceType'>;
    readonly submittedAt: Prisma.FieldRef<"Attendance", 'DateTime'>;
    readonly photoPath: Prisma.FieldRef<"Attendance", 'String'>;
}
export type AttendanceFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AttendanceSelect<ExtArgs> | null;
    omit?: Prisma.AttendanceOmit<ExtArgs> | null;
    include?: Prisma.AttendanceInclude<ExtArgs> | null;
    where: Prisma.AttendanceWhereUniqueInput;
};
export type AttendanceFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AttendanceSelect<ExtArgs> | null;
    omit?: Prisma.AttendanceOmit<ExtArgs> | null;
    include?: Prisma.AttendanceInclude<ExtArgs> | null;
    where: Prisma.AttendanceWhereUniqueInput;
};
export type AttendanceFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AttendanceSelect<ExtArgs> | null;
    omit?: Prisma.AttendanceOmit<ExtArgs> | null;
    include?: Prisma.AttendanceInclude<ExtArgs> | null;
    where?: Prisma.AttendanceWhereInput;
    orderBy?: Prisma.AttendanceOrderByWithRelationInput | Prisma.AttendanceOrderByWithRelationInput[];
    cursor?: Prisma.AttendanceWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AttendanceScalarFieldEnum | Prisma.AttendanceScalarFieldEnum[];
};
export type AttendanceFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AttendanceSelect<ExtArgs> | null;
    omit?: Prisma.AttendanceOmit<ExtArgs> | null;
    include?: Prisma.AttendanceInclude<ExtArgs> | null;
    where?: Prisma.AttendanceWhereInput;
    orderBy?: Prisma.AttendanceOrderByWithRelationInput | Prisma.AttendanceOrderByWithRelationInput[];
    cursor?: Prisma.AttendanceWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AttendanceScalarFieldEnum | Prisma.AttendanceScalarFieldEnum[];
};
export type AttendanceFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AttendanceSelect<ExtArgs> | null;
    omit?: Prisma.AttendanceOmit<ExtArgs> | null;
    include?: Prisma.AttendanceInclude<ExtArgs> | null;
    where?: Prisma.AttendanceWhereInput;
    orderBy?: Prisma.AttendanceOrderByWithRelationInput | Prisma.AttendanceOrderByWithRelationInput[];
    cursor?: Prisma.AttendanceWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AttendanceScalarFieldEnum | Prisma.AttendanceScalarFieldEnum[];
};
export type AttendanceCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AttendanceSelect<ExtArgs> | null;
    omit?: Prisma.AttendanceOmit<ExtArgs> | null;
    include?: Prisma.AttendanceInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.AttendanceCreateInput, Prisma.AttendanceUncheckedCreateInput>;
};
export type AttendanceCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.AttendanceCreateManyInput | Prisma.AttendanceCreateManyInput[];
    skipDuplicates?: boolean;
};
export type AttendanceUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AttendanceSelect<ExtArgs> | null;
    omit?: Prisma.AttendanceOmit<ExtArgs> | null;
    include?: Prisma.AttendanceInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.AttendanceUpdateInput, Prisma.AttendanceUncheckedUpdateInput>;
    where: Prisma.AttendanceWhereUniqueInput;
};
export type AttendanceUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.AttendanceUpdateManyMutationInput, Prisma.AttendanceUncheckedUpdateManyInput>;
    where?: Prisma.AttendanceWhereInput;
    limit?: number;
};
export type AttendanceUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AttendanceSelect<ExtArgs> | null;
    omit?: Prisma.AttendanceOmit<ExtArgs> | null;
    include?: Prisma.AttendanceInclude<ExtArgs> | null;
    where: Prisma.AttendanceWhereUniqueInput;
    create: Prisma.XOR<Prisma.AttendanceCreateInput, Prisma.AttendanceUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.AttendanceUpdateInput, Prisma.AttendanceUncheckedUpdateInput>;
};
export type AttendanceDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AttendanceSelect<ExtArgs> | null;
    omit?: Prisma.AttendanceOmit<ExtArgs> | null;
    include?: Prisma.AttendanceInclude<ExtArgs> | null;
    where: Prisma.AttendanceWhereUniqueInput;
};
export type AttendanceDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AttendanceWhereInput;
    limit?: number;
};
export type AttendanceDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AttendanceSelect<ExtArgs> | null;
    omit?: Prisma.AttendanceOmit<ExtArgs> | null;
    include?: Prisma.AttendanceInclude<ExtArgs> | null;
};
