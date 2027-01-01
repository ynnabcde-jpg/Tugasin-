import React from 'react';

interface State { hasError: boolean; message: string; }

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Terjadi kesalahan yang tidak terduga.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FDFCFD] p-6 text-center text-[#182058]">
          <div className="max-w-md rounded-3xl border border-[#DCE4FA] bg-white p-8 shadow-soft space-y-3">
            <img src="https://cdn.phototourl.com/anon/2027-01-01-b8d50ccd-4b83-4a4f-809b-a20361865ebd.png" alt="Logo TUGASIN!" className="w-auto h-16 mx-auto object-contain max-w-[140px]" referrerPolicy="no-referrer" decoding="async" onError={(e) => { const img = e.currentTarget; if (img.dataset.fallback) return; img.dataset.fallback = '1'; img.src = `${import.meta.env.BASE_URL}logo/tugasin-logo-square.png`; }} />
            <h1 className="font-display text-xl font-extrabold">Ada sedikit kendala</h1>
            <p className="text-xs text-[#5A648E]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-2xl bg-[#76B5FC] px-4 py-2 text-xs font-extrabold text-[#182058]"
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
