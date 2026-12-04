import { type SearchProps } from "./Search.types";
import { SearchInput } from "./Search.styles";

export function Search({
  id,
  name,
  placeholder,
  value,
  onChange,
}: SearchProps) {
  return (
    <SearchInput
      id={id}
      onChange={onChange}
      name={name}
      type="search"
      placeholder={placeholder}
      value={value}
    />
  );
}
