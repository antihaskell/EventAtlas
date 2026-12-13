import styled from "styled-components";

import stage from "@/shared/assets/event-stage.svg";
import { EventScreen } from "@/shared/ui/event-screen";
export const DetailsScreen = styled(EventScreen)`
  & .back {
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
  & .stage {
    height: 360px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: space-between;
    color: white;
    padding: 14px 16px 22px;
    background: #241123 url(${stage}) center/cover;
  }
  & .stage > div {
    width: 100%;
    text-shadow: 0 1px 5px #000;
  }
  & .stage p {
    margin: 0 0 10px;
  }
  & .stage span {
    display: inline-block;
    background: #352b48db;
    border-radius: 99px;
    padding: 6px 12px;
    font-size: 12px;
  }
  & .stage span + span {
    background: #e8fff4;
    color: #08734d;
    text-shadow: none;
  }
  & h1 {
    font-size: 20px;
  }
  & section {
    margin: 14px 12px;
    padding: 16px;
    background: #fff;
    border: 1px solid #e1e6f1;
    border-radius: 20px;
  }
  & h2 {
    font-size: 17px;
  }
  & dl {
    display: grid;
    gap: 12px;
    margin: 12px 0 0;
  }
  & dt {
    color: #68758a;
    font-size: 12px;
  }
  & dd {
    margin: 3px 0 0;
    font-weight: 600;
  }
  & footer {
    background: white;
    border-top: 1px solid #e1e6f1;
    padding: 16px;
  }
  & footer a,
  & footer button {
    width: 100%;
    min-height: 50px;
    border-radius: 14px;
  }
`;
