import "styled-components";
import type { AppTheme } from "./theme";

declare module "styled-components" {
  // Declaration merging connects styled-components to the application's theme.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends AppTheme {}
}
