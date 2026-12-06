import styled from "styled-components";
import Link from "../Link";
import Button from "./Button";

export const AuthContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1;
  gap: 24px;
  padding: calc(32px + env(safe-area-inset-top)) 20px 24px;
`;

export const AuthHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

export const AuthBrandImage = styled.img`
  height: 44px;
  width: 44px;
  border-radius: 12px;
`;

export const AuthTitle = styled.h1`
  font-size: ${({ theme }) => theme.size.large};
  font-weight: ${({ theme }) => theme.weight.bold};
  letter-spacing: -0.01em;
`;

export const AuthStepHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
`;

export const AuthStepTitle = styled.h2`
  font-size: ${({ theme }) => theme.size.title};
  font-weight: ${({ theme }) => theme.weight.bold};
  line-height: 1.15;
  letter-spacing: -0.02em;
`;

export const AuthStepDescription = styled.p`
  font-size: ${({ theme }) => theme.size.normal};
  color: ${({ theme }) => theme.colors.text.light};
  line-height: 1.45;
`;

export const AuthForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
`;

export const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const FieldContainer = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
`;

export const AuthLink = styled(Link)`
  align-self: center;
  padding: 6px;
  color: ${({ theme }) => theme.colors.text.light};
  font-size: ${({ theme }) => theme.size.small};
  text-decoration: underline;
  text-underline-offset: 3px;

  &:hover {
    color: ${({ theme }) => theme.colors.text.lightest};
  }
`;

export const AuthButton = Button;

/** Error or information box shown above or under a form. */
export const Notice = styled.div<{ $tone?: "error" | "info" }>`
  padding: 12px 14px;
  border-radius: 12px;
  font-size: ${({ theme }) => theme.size.small};
  line-height: 1.45;
  border: 1px solid
    ${({ theme, $tone }) =>
      $tone === "error" ? theme.colors.accent.red : theme.colors.border};
  color: ${({ theme, $tone }) =>
    $tone === "error" ? theme.colors.accent.red : theme.colors.text.lighter};
  background: ${({ theme }) => theme.colors.layout.darkest};
`;
