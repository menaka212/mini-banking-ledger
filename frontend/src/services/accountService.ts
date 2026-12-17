
import api from "./api";

export interface Account {
  id: number;
  accountNumber: string;
  balance: number;
}

export const getAccounts = async (): Promise<Account[]> => {
  const response = await api.get<Account[]>("/accounts");
  return response.data;
};

export const createAccount = async (): Promise<Account> => {
  const response = await api.post<Account>("/accounts");
  return response.data;
};
