export interface TicketDto {
  film: string;
  session: string;
  daytime: string;
  row: number;
  seat: number;
  price: number;
}

export interface CreateOrderDto {
  email: string;
  phone: string;
  tickets: TicketDto[];
}

export interface OrderedTicketDto extends TicketDto {
  id: string;
}
