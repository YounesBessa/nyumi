import {
  Add as IconsaxAdd,
  ArrowLeft2 as IconsaxArrowLeft2,
  ArrowRight2 as IconsaxArrowRight2,
  Chart as IconsaxChart,
  Flag as IconsaxFlag,
  Icon,
  IconProps,
  Logout as IconsaxLogout,
  Setting2 as IconsaxSetting2,
  Share as IconsaxShare,
  Trash as IconsaxTrash,
} from "iconsax-react";

// iconsax-react sets its defaults (variant, color, size) through
// `defaultProps`, which React 19 no longer applies to function components.
// These wrappers pass the same defaults explicitly.
const withDefaults = (IconComponent: Icon): Icon => {
  const Wrapped: Icon = (props: IconProps) => (
    <IconComponent
      variant="Linear"
      color="currentColor"
      size="22"
      aria-hidden
      {...props}
    />
  );
  Wrapped.displayName = IconComponent.displayName;
  return Wrapped;
};

export const Add = withDefaults(IconsaxAdd);
export const BackSquare = withDefaults(IconsaxArrowLeft2);
export const ArrowRight = withDefaults(IconsaxArrowRight2);
export const Chart = withDefaults(IconsaxChart);
export const Flag = withDefaults(IconsaxFlag);
export const Logout = withDefaults(IconsaxLogout);
export const Setting2 = withDefaults(IconsaxSetting2);
export const Share = withDefaults(IconsaxShare);
export const Trash = withDefaults(IconsaxTrash);
