"use client";

import { Icon, type NamespacedIconName } from "@astryxdesign/core/Icon";
import { FormField, type FormFieldProps } from "./FormField";

export interface IconFormFieldProps extends Omit<FormFieldProps, "startIcon"> {
  /** Built-in or namespaced icon displayed inside the start of the input bar. */
  startIcon?: NamespacedIconName | FormFieldProps["startIcon"];
}

/**
 * Reusable icon-prefixed input bar built on Astryx TextInput.
 * Crisp contrasting surface, visible sage border, spruce focus ring, and 48px touch target.
 * Safe to reuse on auth screens and across dashboard forms.
 */
export function IconFormField({
  startIcon,
  size = "lg",
  containerClassName,
  controlClassName,
  ...props
}: IconFormFieldProps) {
  const resolvedIcon =
    typeof startIcon === "string" && startIcon.includes(":") ? (
      <Icon
        icon={startIcon as NamespacedIconName}
        size="sm"
        className="text-[#235347]/80"
      />
    ) : (
      startIcon
    );

  const mergedContainerClassName = [
    "w-full gap-1.5 [&_label]:text-[0.8125rem] [&_label]:font-medium [&_label]:text-[#0B2B26]",
    containerClassName,
  ]
    .filter(Boolean)
    .join(" ");

  const mergedControlClassName = [
    "min-h-12 w-full rounded-xl border border-[#8EB69B] bg-white px-3.5 text-base text-[#051F20] transition-[border-color,box-shadow,background-color] duration-150 sm:text-sm",
    "hover:border-[#235347]/70",
    "focus-within:border-[#235347] focus-within:ring-[3px] focus-within:ring-[#235347]/15",
    "[&_input]:text-base [&_input]:text-[#051F20] [&_input]:placeholder:text-[#5A7B68] sm:[&_input]:text-sm",
    controlClassName,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <FormField
      size={size}
      startIcon={resolvedIcon}
      containerClassName={mergedContainerClassName}
      controlClassName={mergedControlClassName}
      {...props}
    />
  );
}
