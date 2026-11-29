import styled from "styled-components"

export const ListWrapper = styled.ul`
    list-style: none;
    padding: 0;
`

export const ListItem = styled.li`
    display: flex;
    gap: 20px;

    h1, h2, h3, h4, h5, h6 {
        margin: 0 0 10px 0;
    }

    p {
        margin-top: 10px;
        color: ${({theme}) => theme.colors.textMuted}
    }
`