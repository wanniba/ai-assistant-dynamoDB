import { GIdxS1, key, PrimaryKey } from "code/dynamodb/table/schema";

export const Table = "User#";
export interface Entity {
  id: string;
  name: string;
  sex: string;
  class: string; 
  
}

export interface Index {
  [PrimaryKey.pk]: string;
  [PrimaryKey.sk]: string;
  [GIdxS1.pk]: string;
}

export interface DB extends Index, Entity {}

export const addIndex = (entity: Entity): DB => {
  const idx: Index = {
    [PrimaryKey.pk]: `${Table + entity.id}`,
    [PrimaryKey.sk]: "#",
    [GIdxS1.pk]: Table,
  };
  return { ...idx, ...entity };
};

export const genPrimaryKey = (id: string): key => {
  return {
    pk: `${Table + id}`,
    sk: `#`,
  };
};
export * as User from "./user";
