import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/Layout";
import {
  AdminAuditLogScreen,
  AdminDisputesScreen,
  AdminOperatorsScreen,
  AdminOverviewScreen,
  AdminSettingsScreen,
  AdminUsersScreen,
} from "./features/admin/AdminScreens";
import {
  AcceptInviteScreen,
  LoginScreen,
  ResetPasswordScreen,
  SignupScreen,
  TermsPrivacyScreen,
} from "./features/auth/AuthScreens";
import { LandingScreen } from "./features/auth/LandingScreen";
import {
  OperatorEarningsScreen,
  OperatorIntakeScreen,
  OperatorOrderDetailScreen,
  OperatorProfileScreen,
  OperatorScheduleScreen,
  OperatorTodayScreen,
} from "./features/operator/OperatorScreens";
import {
  StudentBookScreen,
  StudentHistoryScreen,
  StudentHomeScreen,
  StudentOrderDetailScreen,
  StudentProfileScreen,
  StudentReportProblemScreen,
} from "./features/student/StudentScreens";
import type { ViewState } from "./lib/types";

export function App() {
  const [viewState, setViewState] = useState<ViewState>("ready");

  const wrap = (role: "student" | "operator" | "admin", node: React.ReactNode) => (
    <AppShell role={role} viewState={viewState} onViewStateChange={setViewState}>
      {node}
    </AppShell>
  );

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingScreen />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/signup" element={<SignupScreen />} />
        <Route path="/invite" element={<AcceptInviteScreen />} />
        <Route path="/reset-password" element={<ResetPasswordScreen />} />
        <Route path="/terms" element={<TermsPrivacyScreen />} />

        <Route path="/student" element={wrap("student", <StudentHomeScreen viewState={viewState} />)} />
        <Route path="/student/book" element={wrap("student", <StudentBookScreen viewState={viewState} />)} />
        <Route
          path="/student/orders/:orderId"
          element={wrap("student", <StudentOrderDetailScreen viewState={viewState} />)}
        />
        <Route
          path="/student/orders/:orderId/report"
          element={wrap("student", <StudentReportProblemScreen viewState={viewState} />)}
        />
        <Route path="/student/history" element={wrap("student", <StudentHistoryScreen viewState={viewState} />)} />
        <Route path="/student/profile" element={wrap("student", <StudentProfileScreen viewState={viewState} />)} />

        <Route path="/operator" element={wrap("operator", <OperatorTodayScreen viewState={viewState} />)} />
        <Route path="/operator/intake" element={wrap("operator", <OperatorIntakeScreen viewState={viewState} />)} />
        <Route
          path="/operator/orders/:orderId"
          element={wrap("operator", <OperatorOrderDetailScreen viewState={viewState} />)}
        />
        <Route path="/operator/schedule" element={wrap("operator", <OperatorScheduleScreen viewState={viewState} />)} />
        <Route path="/operator/earnings" element={wrap("operator", <OperatorEarningsScreen viewState={viewState} />)} />
        <Route path="/operator/profile" element={wrap("operator", <OperatorProfileScreen viewState={viewState} />)} />

        <Route path="/admin" element={wrap("admin", <AdminOverviewScreen viewState={viewState} />)} />
        <Route path="/admin/operators" element={wrap("admin", <AdminOperatorsScreen viewState={viewState} />)} />
        <Route path="/admin/users" element={wrap("admin", <AdminUsersScreen viewState={viewState} />)} />
        <Route path="/admin/disputes" element={wrap("admin", <AdminDisputesScreen viewState={viewState} />)} />
        <Route path="/admin/settings" element={wrap("admin", <AdminSettingsScreen viewState={viewState} />)} />
        <Route path="/admin/audit" element={wrap("admin", <AdminAuditLogScreen viewState={viewState} />)} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
