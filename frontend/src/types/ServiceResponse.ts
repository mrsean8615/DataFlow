export type ServiceResponse<T> = {
  returnCode: number;
  returnMessage: string;
  data: T | null;
};
