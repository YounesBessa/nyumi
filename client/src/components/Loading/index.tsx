import { IonSpinner } from "@ionic/react";
import styled from "styled-components";

const Loading: React.FC<{ label?: string }> = ({ label = "Chargement…" }) => (
  <Container role="status">
    <IonSpinner name="crescent" />
    <span>{label}</span>
  </Container>
);

const Container = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 200px;
  height: 100%;
  color: ${({ theme }) => theme.colors.text.light};
  font-size: ${({ theme }) => theme.size.small};
`;

export default Loading;
