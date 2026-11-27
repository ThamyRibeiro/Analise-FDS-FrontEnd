import type { ComponentPropsWithRef } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonProps = ComponentPropsWithRef<"button"> & { variant?: ButtonVariant };
