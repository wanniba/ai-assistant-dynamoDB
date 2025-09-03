import { Repository } from "repository";
import { User } from "./user";


export class UserRepo extends Repository<User.DB> {
  private static instance: UserRepo;
  public static getInstance(): UserRepo {
    if (!UserRepo.instance) {
      UserRepo.instance = new UserRepo();
    }
    return UserRepo.instance;
  }  
}
