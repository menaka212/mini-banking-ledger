
import api from "./api";

export interface TransactionResponse {
  transactionId: number;
  transactionType: string;
  amount: number;
  status: string;
  createdAt: string;
}

export const depositMoney = async (
  accountId: number,
  amount: number
): Promise<TransactionResponse> => {
  const response = await api.post<TransactionResponse>(
    `/accounts/${accountId}/deposit`,
    { amount }
  );

  return response.data;
};

export const withdrawMoney = async (
  accountId: number,
  amount: number
): Promise<TransactionResponse> => {
  const response = await api.post<TransactionResponse>(
    `/accounts/${accountId}/withdraw`,
    { amount }
  );

  return response.data;
};


export const transferMoney = async (
  accountId: number,
  receiverAccountNumber: string,
  amount: number
): Promise<TransactionResponse> => {
  const response = await api.post<TransactionResponse>(
    `/accounts/${accountId}/transfer`,
    {
      receiverAccountNumber,
      amount,
    }
  );

  return response.data;
};
export const getTransactionHistory = async (
  accountId: number
): Promise<TransactionResponse[]> => {
  const response = await api.get<TransactionResponse[]>(
    `/accounts/${accountId}/transactions`
  );

  return response.data;
};

