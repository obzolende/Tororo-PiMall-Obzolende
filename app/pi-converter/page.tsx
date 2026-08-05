import Link from "next/link"
import { ArrowLeft, RefreshCw, Globe, DollarSign } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function PiConverterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50">
      <div className="container mx-auto px-4 py-8">

        <Link href="/">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="bg-white rounded-xl shadow-xl p-8 max-w-5xl mx-auto">

          <div className="flex justify-center mb-4">
            <Globe className="w-16 h-16 text-yellow-600" />
          </div>

          <h1 className="text-4xl font-bold text-center mb-2">
            Pi Financial Hub
          </h1>

          <p className="text-center text-gray-600 mb-8">
            Convert Pi into African currencies, major world currencies and
            cryptocurrencies.
          </p>

          <div className="space-y-4">

            <input
              type="number"
              placeholder="Enter Pi Amount"
              className="w-full border rounded-lg p-3"
            />

            <select className="w-full border rounded-lg p-3">
              <option>Select Currency</option>

              <optgroup label="African Currencies">
                <option>🇺🇬 Uganda Shilling (UGX)</option>
                <option>🇰🇪 Kenyan Shilling (KES)</option>
                <option>🇹🇿 Tanzanian Shilling (TZS)</option>
                <option>🇷🇼 Rwandan Franc (RWF)</option>
                <option>🇧🇮 Burundian Franc (BIF)</option>
                <option>🇸🇸 South Sudanese Pound (SSP)</option>
                <option>🇪🇹 Ethiopian Birr (ETB)</option>
                <option>🇪🇬 Egyptian Pound (EGP)</option>
                <option>🇳🇬 Nigerian Naira (NGN)</option>
                <option>🇬🇭 Ghanaian Cedi (GHS)</option>
                <option>🇿🇦 South African Rand (ZAR)</option>
                <option>🇿🇲 Zambian Kwacha (ZMW)</option>
                <option>🇿🇼 Zimbabwe Gold (ZiG)</option>
                <option>🇲🇼 Malawian Kwacha (MWK)</option>
                <option>🇲🇿 Mozambican Metical (MZN)</option>
                <option>🇦🇴 Angolan Kwanza (AOA)</option>
                <option>🇨🇩 Congolese Franc (CDF)</option>
                <option>🇲🇦 Moroccan Dirham (MAD)</option>
                <option>🇹🇳 Tunisian Dinar (TND)</option>
                <option>🇩🇿 Algerian Dinar (DZD)</option>
              </optgroup>

              <optgroup label="Major World Currencies">
                <option>🇺🇸 US Dollar (USD)</option>
                <option>🇪🇺 Euro (EUR)</option>
                <option>🇬🇧 British Pound (GBP)</option>
                <option>🇨🇦 Canadian Dollar (CAD)</option>
                <option>🇦🇺 Australian Dollar (AUD)</option>
                <option>🇳🇿 New Zealand Dollar (NZD)</option>
                <option>🇨🇭 Swiss Franc (CHF)</option>
                <option>🇯🇵 Japanese Yen (JPY)</option>
                <option>🇨🇳 Chinese Yuan (CNY)</option>
                <option>🇮🇳 Indian Rupee (INR)</option>
                <option>🇸🇬 Singapore Dollar (SGD)</option>
                <option>🇦🇪 UAE Dirham (AED)</option>
                <option>🇸🇦 Saudi Riyal (SAR)</option>
              </optgroup>

              <optgroup label="Cryptocurrencies">
                <option>₿ Bitcoin (BTC)</option>
                <option>Ξ Ethereum (ETH)</option>
                <option>Tether (USDT)</option>
                <option>BNB</option>
                <option>Solana (SOL)</option>
                <option>XRP</option>
                <option>Cardano (ADA)</option>
              </optgroup>

            </select>

            <Button className="w-full bg-yellow-600 hover:bg-yellow-700">
              <RefreshCw className="w-5 h-5 mr-2" />
              Convert
            </Button>

          </div>

          <div className="mt-10 border rounded-xl p-6 bg-gray-50">

            <h2 className="text-2xl font-bold mb-4 flex items-center">
              <DollarSign className="w-6 h-6 mr-2" />
              Conversion Result
            </h2>

            <p className="text-gray-600">
              Enter a Pi amount, choose a currency, then click
              <strong> Convert</strong>.
            </p>

          </div>

        </div>

      </div>
    </div>
  )
}