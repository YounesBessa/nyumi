import { IonContent, IonPage } from "@ionic/react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import ROUTES from "../../constants/routes";
import { BackSquare } from "../Icon";

interface Props {
  toolbar?: boolean;
  /** Title shown in the toolbar */
  title?: string;
  /** Element shown on the right of the toolbar */
  header?: React.ReactNode;
  disableBack?: boolean;
  /** Where the back button goes (home by default) */
  backTo?: string;
  children: React.ReactNode;
}

const Page: React.FC<Props> = ({
  children,
  toolbar = false,
  disableBack,
  backTo = ROUTES.MAIN,
  title,
  header,
}: Props) => {
  const navigate = useNavigate();
  return (
    <Container>
      <Content>
        <Inner>
          {toolbar && (
            <Toolbar>
              {!disableBack ? (
                <IconButton
                  type="button"
                  aria-label="Retour"
                  onClick={() => navigate(backTo)}
                >
                  <BackSquare />
                </IconButton>
              ) : (
                <Spacer />
              )}
              {title && <ToolbarTitle>{title}</ToolbarTitle>}
              {header ?? <Spacer />}
            </Toolbar>
          )}
          {children}
        </Inner>
      </Content>
    </Container>
  );
};

const Container = styled(IonPage)`
  background-color: ${({ theme }) => theme.colors.layout.darker};
  color: ${({ theme }) => theme.colors.text.lightest};
`;

const Content = styled(IonContent)`
  --background: ${({ theme }) => theme.colors.layout.darker};
  --color: ${({ theme }) => theme.colors.text.lightest};
`;

/* Phone-width column, centred on larger screens */
const Inner = styled.div`
  max-width: 480px;
  min-height: 100%;
  margin: 0 auto;
  padding: 0 0 calc(24px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
`;

const Toolbar = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: calc(16px + env(safe-area-inset-top)) 16px 8px;
`;

const ToolbarTitle = styled.h1`
  flex: 1;
  text-align: center;
  font-size: ${({ theme }) => theme.size.medium};
  font-weight: ${({ theme }) => theme.weight.semiBold};
`;

export const IconButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.layout.darkest};
  color: ${({ theme }) => theme.colors.text.lightest};
  cursor: pointer;
  transition: filter 0.2s;

  &:hover {
    filter: brightness(0.95);
  }
`;

const Spacer = styled.span`
  width: 40px;
`;

export default Page;
