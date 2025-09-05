export enum PrimaryKey {
  pk = "Partition_Key",
  sk = "Sort_Key",
}

export enum GSS_1 {
  index = "GIdx",
  pk = "GIdx_Partition",
  sk = "GIdx_Sort",
}

export enum GSS_2 {
  index = "GIdx2",
  pk = "GIdx_Partition2",
  sk = "Sort_Key",
}

export enum GSN_3 {
  index = "GIdx3",
  pk = "GIdx_Partition3",
  sk = "Sort_Key3",
}

export enum GSN_4 {
  index = "GIdx4",
  pk = "GIdx_Partition4",
  sk = "Sort_Key4",
}

export enum GSN_5 {
  index = "GIdx5",
  pk = "GIdx_Partition5",
  sk = "Sort_Key5",
}
export enum GSN_6 {
  index = "GIdx6",
  pk = "GIdx_Partition6",
  sk = "Sort_Key6",
}
export enum GSN_7 {
  index = "GIdx7",
  pk = "GIdx_Partition7",
  sk = "Sort_Key7",
}
export enum GSN_8 {
  index = "GIdx8",
  pk = "GIdx_Partition8",
  sk = "Sort_Key8",
}
export enum PIdx {
  pk = "Partition_Key",
  sk = "Sort_Key",
}
export enum LIdx {
  index = "LIdxN1_Sort",
  pk = "Partition_Key",
  sk = "LIdxN1_Sort",
}
export enum LIdx2 {
  index = "LIdxN2_Sort",
  pk = "Partition_Key",
  sk = "LIdxN2_Sort",
}
export enum LIdx3 {
  index = "LIdxN3_Sort",
  pk = "Partition_Key",
  sk = "LIdxN3_Sort",
}
export enum LIdx4 {
  index = "LIdxN4_Sort",
  pk = "Partition_Key",
  sk = "LIdxN4_Sort",
}

export enum Symbol {
  split = "#",
}
export enum GIdxS1 {
  index = "GIdxS1",
  pk = "GIdxS1",
}

export enum GIdxS2 {
  index = "GIdxS2",
  pk = "GIdxS2",
}
export interface SchemaIndex {
  name?: string;
  pk: string;
  sk?: string;
}

export const Primary_Index: SchemaIndex = {
  pk: PrimaryKey.pk,
  sk: PrimaryKey.sk,
};
export const LIdx_1_SS: SchemaIndex = {
  name: GSS_1.index,
  pk: GSS_1.pk,
  sk: GSS_1.sk,
};
export const GIdx_1_SS: SchemaIndex = {
  name: GSS_1.index,
  pk: GSS_1.pk,
  sk: GSS_1.sk,
};
export const GIdx_2_SS: SchemaIndex = {
  name: GSS_2.index,
  pk: GSS_2.pk,
  sk: GSS_2.sk,
};
export const GIdx_3_SN: SchemaIndex = {
  name: GSN_3.index,
  pk: GSN_3.pk,
  sk: GSN_3.sk,
};

export const GIdx_4_SN: SchemaIndex = {
  name: GSN_4.index,
  pk: GSN_4.pk,
  sk: GSN_4.sk,
};

export const GIdx_5_SN: SchemaIndex = {
  name: GSN_5.index,
  pk: GSN_5.pk,
  sk: GSN_5.sk,
};
export const GIdx_6_SN: SchemaIndex = {
  name: GSN_6.index,
  pk: GSN_6.pk,
  sk: GSN_6.sk,
};
export const GIdx_7_SN: SchemaIndex = {
  name: GSN_7.index,
  pk: GSN_7.pk,
  sk: GSN_7.sk,
};
export const GIdx_8_SN: SchemaIndex = {
  name: GSN_8.index,
  pk: GSN_8.pk,
  sk: GSN_8.sk,
};
export const GIdx_S1: SchemaIndex = {
  name: GIdxS1.index,
  pk: GIdxS1.pk,
};

export const GIdx_S2: SchemaIndex = {
  name: GIdxS2.index,
  pk: GIdxS2.pk,
};
export const LIdx_1_SN: SchemaIndex = {
  name: LIdx.index,
  pk: LIdx.pk,
  sk: LIdx.sk,
};
export const LIdx_2_SN: SchemaIndex = {
  name: LIdx2.index,
  pk: LIdx2.pk,
  sk: LIdx2.sk,
};
export const LIdx_3_SN: SchemaIndex = {
  name: LIdx3.index,
  pk: LIdx3.pk,
  sk: LIdx3.sk,
};
export const LIdx_4_SN: SchemaIndex = {
  name: LIdx4.index,
  pk: LIdx4.pk,
  sk: LIdx4.sk,
};
export interface key {
  pk: string;
  sk: string;
}

export interface Index {
  name: string;
  pk: string;
  sk?: string;
}
