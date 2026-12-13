import styled from "styled-components";

import ticketCover from "@/shared/assets/ticket-cover.svg";
import { EventScreen } from "@/shared/ui/event-screen";
export const TicketsScreen = styled(EventScreen)`
  & p {
    margin: 0;
  }
  & > header > div {
    height: 34px;
    display: grid;
    grid-template-columns: 34px 1fr 34px;
    align-items: center;
    text-align: center;
  }
  & > header a {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: #ffffff30;
    text-decoration: none;
    color: white;
    font-size: 21px;
  }
  & > header h1 {
    font-size: 17px;
  }
  & > header section {
    height: 95px;
    box-sizing: border-box;
    margin-top: 16px;
    border-radius: 16px;
    background: #ffffff24;
    padding: 14px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
  }
  & > header strong {
    display: block;
    font-size: 48px;
    line-height: 1;
    font-weight: 800;
  }
  & nav {
    display: flex;
    padding: 0 12px;
    background: white;
    border-bottom: 1px solid #e1e6f1;
  }
  & nav button {
    flex: 1;
    background: none;
    color: #66748a;
    border: 0;
    border-bottom: 3px solid transparent;
    padding: 12px 2px;
    font: inherit;
    font-weight: 650;
  }
  & nav [aria-pressed="true"] {
    color: #5247f5;
    border-color: #5247f5;
  }
  & .ea-ticket,
  & .ticket-empty {
    min-width: 0;
    border-radius: 24px;
    overflow: hidden;
    background: white;
    border: 1px solid #e1e6f1;
  }
  & .ticket-empty {
    padding: 20px;
    display: grid;
    gap: 14px;
  }
  & .ea-ticket > header {
    height: 178px;
    box-sizing: border-box;
    background: #251428 url(${ticketCover}) center/cover;
    color: white;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 12px 14px 14px;
  }
  & .ea-ticket header span {
    align-self: flex-end;
    background: #ffffffeb;
    color: #313950;
    border-radius: 99px;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 700;
  }
  & .ea-ticket h2 {
    font-size: 18px;
  }
  & .ea-ticket header p {
    font-size: 13px;
  }
  & .ticket-body {
    padding: 14px;
  }
  & .ticket-body dl {
    margin: 0 0 12px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  & .ticket-body dl div {
    min-width: 0;
    min-height: 68px;
    box-sizing: border-box;
    background: #f8f9fd;
    border-radius: 14px;
    padding: 12px;
  }
  & .ticket-body dl div:last-child {
    grid-column: span 2;
  }
  & .ticket-body dt,
  & .ticket-body footer {
    font-size: 12px;
    color: #65718a;
  }
  & .ticket-body dd {
    margin: 6px 0 0;
    font-weight: 650;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  & .ticket-body footer {
    display: flex;
    justify-content: space-between;
    margin-top: 14px;
  }
  & .ticket-body a {
    color: #5247f5;
  }
`;
