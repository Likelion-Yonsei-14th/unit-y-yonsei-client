import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import "./index.css";
import Home from "./pages/HomePage";
import BoothList from "./pages/booth/BoothList";
import AvailableBoothListPage from "./pages/booth/reservation/AvailableBoothList";
import LostFound from "./pages/information/LostFound";
import BarrierFree from "./pages/information/BarrierFree";
import { InformationMainPage } from './pages/more/InformationMainPage';
import ReviewPage from './pages/more/ReviewPage';
import ReviewSubmitPage from './pages/more/ReviewSubmitPage';
import ReviewDonePage from './pages/more/ReviewDonePage';
import MakerPage from './pages/more/MakerPage';
import BoothDetailPage from "./pages/booth/BoothDetailPage";
import ReservationFormPage from "./pages/booth/reservation/ReservationFormPage";
import ReservationCompletePage from "./pages/booth/reservation/ReservationCompletePage";
import ReservationCheckPage from "./pages/booth/reservation/ReservationCheckPage";
import MyReservationPage from "./pages/booth/reservation/MyReservationPage";
import PerformanceDetailPage from "./pages/performance/PerformanceDetailPage";
import PerformanceListPage from "./pages/performance/PerformanceListPage";
import NoticePage from "./pages/more/NoticePage";
import NoticeDetailPage from "./pages/more/NoticeDetailPage";
import { useEffect } from "react";
import  ReactGA  from "react-ga4";

function GAListener() {
  const location = useLocation();

  useEffect(() => {
    ReactGA.send({
      hitType: "pageview",
      page: location.pathname,
    });
  }, [location]);

  return null;
}

function App() {
  return (
    <div className="min-h-screen bg-gray-100 flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-white shadow-md">
        <BrowserRouter>
        <GAListener />
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<Home />} />
            <Route path="/booth" element={<BoothList />} />
            <Route path="/reservation" element={<AvailableBoothListPage />} />
            <Route path="/performance" element={<PerformanceListPage />} />
            <Route
              path="/performance/:id"
              element={<PerformanceDetailPage />}
            />
            <Route path="/booths/:id" element={<BoothDetailPage />} />
            <Route path="/more/lost-found" element={<LostFound />} />
            <Route path="/more/barrier-free" element={<BarrierFree />} />
            <Route path="/more" element={<InformationMainPage />} />
            <Route path="/more/notices" element={<NoticePage />} />
            <Route path="/more/notice/:id" element={<NoticeDetailPage />} />
            <Route path="/more/review" element={<ReviewPage />} />
            <Route path="/more/review-submit" element={<ReviewSubmitPage />} />
            <Route path="/more/review-done" element={<ReviewDonePage />} />
            <Route path="/more/makers" element={<MakerPage />} />
            <Route path="/reservations/booths/:id" element={<ReservationFormPage />} />
            <Route path="/reservation-complete" element={<ReservationCompletePage />} />
            <Route path="/reservations/check" element={<ReservationCheckPage />} />
            <Route path="/reservations/my" element={<MyReservationPage />} />
          </Routes>
        </BrowserRouter>
      </div>
    </div>
  );
}

export default App;