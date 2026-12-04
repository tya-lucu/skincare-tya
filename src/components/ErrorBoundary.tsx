import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Terjadi kesalahan pada aplikasi.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('TYAA ErrorBoundary:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      let friendlyText =
        'Maaf, terjadi gangguan saat memuat data. Silakan muat ulang halaman atau coba masuk kembali.';
      if (this.state.message.includes('Missing or insufficient permissions')) {
        friendlyText =
          'Akses database memerlukan akun dengan email terverifikasi. Pastikan Anda sudah masuk dengan Google atau verifikasi email Anda.';
      } else if (this.state.message.includes('Quota exceeded')) {
        friendlyText =
          'Batas baca/tulis harian Firestore tercapai. Kuota akan diperbarui kembali pada hari berikutnya.';
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFF] px-6 py-12 dark:bg-[#0E1320]">
          <div className="w-full max-w-md rounded-2xl border border-sky-100 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-[#151B2C]">
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Terjadi Kendala di TYAA
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {friendlyText}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#BAE6FD] to-[#FBCFE8] px-5 py-2.5 text-sm font-semibold text-slate-900 transition-transform hover:scale-[1.02]"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
