import { useEffect, useRef } from "react";

interface TradingViewWidgetProps {
  symbol: string;
  height?: number | string;
  theme?: "dark" | "light";
  autosize?: boolean;
}

export function TradingViewWidget({ symbol, height = 400, theme = "dark", autosize = false }: TradingViewWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.innerHTML = "";

    const tvSymbol = getTradingViewSymbol(symbol);

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: autosize,
      height: autosize ? undefined : height,
      symbol: tvSymbol,
      interval: "15",
      timezone: "Etc/UTC",
      theme: theme,
      style: "1",
      locale: "en",
      allow_symbol_change: false,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: false,
      calendar: false,
      hide_volume: true,
      support_host: "https://www.tradingview.com",
      backgroundColor: theme === "dark" ? "rgba(19, 23, 34, 1)" : "rgba(255, 255, 255, 1)",
      gridColor: theme === "dark" ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.06)",
    });

    containerRef.current.appendChild(script);
  }, [symbol, height, theme, autosize]);

  return (
    <div className="tradingview-widget-container" style={{ height: autosize ? "100%" : height }}>
      <div ref={containerRef} style={{ height: "100%" }} />
    </div>
  );
}

export function TradingViewMiniWidget({ symbol, height = 300, theme = "dark" }: { symbol: string; height?: number; theme?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.innerHTML = "";

    const tvSymbol = getTradingViewSymbol(symbol);

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      symbols: [[tvSymbol, tvSymbol]],
      chartOnly: true,
      width: "100%",
      height: height,
      locale: "en",
      colorTheme: theme,
      autosize: false,
      showVolume: false,
      showMA: false,
      hideDateRanges: false,
      hideMarketStatus: true,
      hideSymbolLogo: false,
      scalePosition: "right",
      scaleMode: "Normal",
      fontFamily: "-apple-system, BlinkMacSystemFont, Trebuchet MS, Roboto, Ubuntu, sans-serif",
      fontSize: "10",
      noTimeScale: false,
      valuesTracking: "1",
      changeMode: "price-and-percent",
      chartType: "area",
      lineWidth: 2,
      lineType: 0,
      dateRanges: ["1d|15", "1m|30", "3m|60", "12m|1D", "60m|1W", "all|1M"],
    });

    containerRef.current.appendChild(script);
  }, [symbol, height, theme]);

  return (
    <div className="tradingview-widget-container overflow-hidden rounded-lg" style={{ height }}>
      <div ref={containerRef} style={{ height: "100%" }} />
    </div>
  );
}

export function TradingViewMarketOverview({ theme = "dark", height = 500 }: { theme?: string; height?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.innerHTML = "";

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      colorTheme: theme,
      dateRange: "1D",
      showChart: true,
      locale: "en",
      largeChartUrl: "",
      isTransparent: true,
      showSymbolLogo: true,
      showFloatingTooltip: true,
      width: "100%",
      height: height,
      plotLineColorGrowing: "rgba(34, 197, 94, 1)",
      plotLineColorFalling: "rgba(239, 68, 68, 1)",
      gridLineColor: "rgba(255, 255, 255, 0.03)",
      scaleFontColor: "rgba(255, 255, 255, 0.5)",
      belowLineFillColorGrowing: "rgba(34, 197, 94, 0.12)",
      belowLineFillColorFalling: "rgba(239, 68, 68, 0.12)",
      belowLineFillColorGrowingBottom: "rgba(34, 197, 94, 0)",
      belowLineFillColorFallingBottom: "rgba(239, 68, 68, 0)",
      symbolActiveColor: "rgba(34, 197, 94, 0.12)",
      tabs: [
        {
          title: "Forex",
          symbols: [
            { s: "FX:EURUSD", d: "EUR/USD" },
            { s: "FX:GBPUSD", d: "GBP/USD" },
            { s: "FX:USDJPY", d: "USD/JPY" },
            { s: "FX:AUDUSD", d: "AUD/USD" },
          ],
        },
        {
          title: "Crypto",
          symbols: [
            { s: "BINANCE:BTCUSDT", d: "BTC/USDT" },
            { s: "BINANCE:ETHUSDT", d: "ETH/USDT" },
            { s: "BINANCE:SOLUSDT", d: "SOL/USDT" },
          ],
        },
        {
          title: "Indices",
          symbols: [
            { s: "FOREXCOM:SPXUSD", d: "S&P 500" },
            { s: "FOREXCOM:NSXUSD", d: "Nasdaq 100" },
            { s: "FOREXCOM:DJI", d: "Dow 30" },
          ],
        },
      ],
    });

    containerRef.current.appendChild(script);
  }, [theme, height]);

  return (
    <div className="tradingview-widget-container overflow-hidden rounded-lg" style={{ height }}>
      <div ref={containerRef} style={{ height: "100%" }} />
    </div>
  );
}

function getTradingViewSymbol(symbol: string): string {
  const map: Record<string, string> = {
    EURUSD: "FX:EURUSD",
    GBPUSD: "FX:GBPUSD",
    USDJPY: "FX:USDJPY",
    AUDUSD: "FX:AUDUSD",
    USDCAD: "FX:USDCAD",
    NZDUSD: "FX:NZDUSD",
    USDCHF: "FX:USDCHF",
    EURGBP: "FX:EURGBP",
    EURJPY: "FX:EURJPY",
    GBPJPY: "FX:GBPJPY",
    AUDJPY: "FX:AUDJPY",
    EURAUD: "FX:EURAUD",
    EURCHF: "FX:EURCHF",
    GBPAUD: "FX:GBPAUD",
    CADJPY: "FX:CADJPY",
    BTCUSD: "BINANCE:BTCUSDT",
    ETHUSD: "BINANCE:ETHUSDT",
    SOLUSD: "BINANCE:SOLUSDT",
    XRPUSD: "BINANCE:XRPUSDT",
    DOGEUSD: "BINANCE:DOGEUSDT",
    ADAUSD: "BINANCE:ADAUSDT",
    DOTUSD: "BINANCE:DOTUSDT",
    BNBUSD: "BINANCE:BNBUSDT",
    AAPL: "NASDAQ:AAPL",
    TSLA: "NASDAQ:TSLA",
    GOOGL: "NASDAQ:GOOGL",
    MSFT: "NASDAQ:MSFT",
    AMZN: "NASDAQ:AMZN",
    META: "NASDAQ:META",
    NVDA: "NASDAQ:NVDA",
    SPX500: "FOREXCOM:SPXUSD",
    NAS100: "FOREXCOM:NSXUSD",
    US30: "FOREXCOM:DJI",
    UK100: "SPREADEX:FTSE",
    GER40: "SPREADEX:GDAXI",
    XAUUSD: "OANDA:XAUUSD",
    XAGUSD: "OANDA:XAGUSD",
    USOIL: "TVC:USOIL",
  };
  return map[symbol] || `FX:${symbol}`;
}
