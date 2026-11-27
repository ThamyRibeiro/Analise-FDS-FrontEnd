export type TabsProps<T extends string> = {
  id: string;
  label: string;
  items: readonly { value: T; label: string; count?: number }[];
  value: T;
  onValueChange: (value: T) => void;
};
