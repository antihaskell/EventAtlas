import styled from "styled-components";

const NavbarWrapper = styled.nav`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
`;

const NavbarInner = styled.ul`
  display: flex;
  list-style: none;
  justify-content: space-around;
  background-color: white;
  max-width: 300px;
  margin: 0;
  margin-left: auto;
  margin-right: auto;
  padding: 0;
  border-radius: 14px;
  margin-bottom: 3px;
`;

const NavigationElement = styled.li`
  padding: 15px;
`;

export function Navigation() {
  return (
    <NavbarWrapper>
      <NavbarInner>
        <NavigationElement>1</NavigationElement>
        <NavigationElement>2</NavigationElement>
        <NavigationElement>3</NavigationElement>
      </NavbarInner>
    </NavbarWrapper>
  );
}
