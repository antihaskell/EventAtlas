import styled from "styled-components";

const accent = "linear-gradient(#6157ff, #5247f5)";

export const Trigger = styled.button`
  flex: 0 0 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 14px;
  background: ${accent};
  color: white;
  cursor: pointer;
`;
export const Sheet = styled.dialog`
  width: min(100%, 390px);
  max-width: 100%;
  max-height: calc(100dvh - min(118px, 10.54dvh));
  box-sizing: border-box;
  margin: auto auto 0;
  padding: 18px 20px;
  border: 0;
  border-radius: 30px 30px 0 0;
  background: white;
  color: #111b30;
  font:
    14px/1.35 "Segoe UI",
    system-ui,
    sans-serif;
  overscroll-behavior: contain;
  &::backdrop {
    background: rgb(18 27 43 / 26%);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 18px;
    border-bottom: 1px solid #e1e6f1;
  }
  h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 800;
  }
  fieldset {
    margin: 0;
    padding: 0;
    min-width: 0;
    border: 0;
  }
  .group {
    padding: 18px 0;
    border-bottom: 1px solid #e1e6f1;
  }
  .location {
    border: 0;
    padding-bottom: 0;
  }
  legend {
    padding: 0;
    margin-bottom: 14px;
    font-size: 16px;
    font-weight: 750;
    line-height: 21px;
  }
  section {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .prices {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .places {
    grid-template-columns: 1fr;
  }
  .places button {
    justify-content: flex-start;
    padding-inline: 14px;
  }
  .sub {
    margin: 12px 0 10px;
    color: #55627d;
    font-weight: 600;
  }
  input:not([type="range"]),
  select {
    width: 100%;
    height: 40px;
    box-sizing: border-box;
    min-width: 0;
    padding: 0 12px;
    border: 0;
    border-radius: 14px;
    background: #f3f5fa;
    color: #131d31;
    font: inherit;
  }
  .bounds {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 10px;
    color: #8a93a8;
  }
  .extra {
    margin-top: 10px;
  }
  .radius {
    margin-top: 18px;
  }
  input[type="range"] {
    display: block;
    height: 20px;
    width: 100%;
    margin: -7px 0 3px;
    accent-color: #5247f5;
  }
  .scale {
    display: flex;
    justify-content: space-between;
    color: #55627d;
  }
  footer {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2px;
    margin-top: 10px;
  }
  footer button {
    height: 56px;
  }
`;
export const Chip = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  border-radius: 14px;
  border: 1px solid transparent;
  background: #f3f5fa;
  color: #131d31;
  font: inherit;
  font-weight: 650;
  cursor: pointer;
  &[aria-pressed="true"],
  &[type="submit"] {
    background: ${accent};
    color: white;
  }
  &.category[aria-pressed="true"] {
    background: white;
    color: #5247f5;
    border-color: currentColor;
  }
  &.free[aria-pressed="true"] {
    background: #f3fffa;
    color: #10a96b;
    border-color: #14c58d;
  }
  &[aria-label="Закрыть"] {
    width: 36px;
    min-height: 36px;
    border-radius: 50%;
    font-size: 22px;
  }
`;
