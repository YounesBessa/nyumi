import {
  AddSquare as IconsaxAddSquare,
  BackSquare as IconsaxBackSquare,
  Icon,
  IconProps,
  Kanban as IconsaxKanban,
  Setting2 as IconsaxSetting2,
  Share as IconsaxShare,
} from "iconsax-react";

// iconsax-react sets its defaults (variant, color, size) through
// `defaultProps`, which React 19 no longer applies to function components.
// These wrappers pass the same defaults explicitly.
const withDefaults = (IconComponent: Icon): Icon => {
  const Wrapped: Icon = (props: IconProps) => (
    <IconComponent variant="Linear" color="currentColor" size="24" {...props} />
  );
  Wrapped.displayName = IconComponent.displayName;
  return Wrapped;
};

export const AddSquare = withDefaults(IconsaxAddSquare);
export const BackSquare = withDefaults(IconsaxBackSquare);
export const Kanban = withDefaults(IconsaxKanban);
export const Setting2 = withDefaults(IconsaxSetting2);
export const Share = withDefaults(IconsaxShare);
