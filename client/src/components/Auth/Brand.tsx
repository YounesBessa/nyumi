import { AuthBrandImage, AuthHeader, AuthTitle } from "../Layout/Auth";
import APP from "../../constants/app";

const Brand: React.FC = () => (
  <AuthHeader>
    <AuthBrandImage src="/assets/icon/logo.svg" alt="" />
    <AuthTitle>{APP.NAME}</AuthTitle>
  </AuthHeader>
);

export default Brand;
