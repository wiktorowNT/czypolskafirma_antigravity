import { Metadata } from "next"
import { Search, TrendingUp, Globe2, HandCoins } from "lucide-react"
import { kartySpolecznosciowe } from "@/lib/meta-strony"

const OPIS = "Dlaczego powstał projekt CzyPolskaFirma i jak pomaga konsumentom sprawdzać, kto naprawdę stoi za markami działającymi w Polsce."

export const metadata: Metadata = {
  title: "O projekcie",
  description: OPIS,
  ...kartySpolecznosciowe({ tytul: "O projekcie | CzyPolskaFirma.pl", opis: OPIS, sciezka: "/o-projekcie" }),
  alternates: {
    canonical: "https://czypolskafirma.pl/o-projekcie",
  },
}

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-warm py-12 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight mb-4">
            Dlaczego powstał ten projekt?
          </h1>
          <p className="text-lg text-ink-2 max-w-2xl mx-auto">
            CzyPolskaFirma.pl to niezależna inicjatywa, która zrodziła się z potrzeby budowania 
            świadomości konsumenckiej oraz wspierania polskiej gospodarki.
          </p>
        </div>

        {/* Content Blocks */}
        <div className="space-y-8 sm:space-y-12">
          
          {/* Block 1 */}
          <div className="bg-white rounded-2xl p-8 sm:p-10 border border-line">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-warm flex items-center justify-center flex-shrink-0">
                <Search className="w-6 h-6 text-ink" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-ink">Świadome zakupy</h2>
            </div>
            <p className="text-ink-2 leading-relaxed text-sm sm:text-base">
              Codziennie robimy zakupy i wybieramy usługi, rzadko zastanawiając się, 
              dokąd finalnie trafiają nasze pieniądze. Wiele znanych i lubianych marek, 
              które od lat są obecne na polskim rynku i kojarzą się z rodzimą produkcją, 
              w rzeczywistości należy do zagranicznych korporacji. Naszym celem jest 
              dostarczenie prostego narzędzia, które pozwala zweryfikować 
              rzeczywiste pochodzenie kapitału i strukturę właścicielską firm.
            </p>
          </div>

          {/* Block 2 */}
          <div className="bg-white rounded-2xl p-8 sm:p-10 border border-line">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-brand-soft flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-6 h-6 text-brand-ink" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-ink">Rozwój polskiej gospodarki</h2>
            </div>
            <p className="text-ink-2 leading-relaxed text-sm sm:text-base">
              Wierzymy, że wspieranie rodzimych przedsiębiorstw ma ogromny sens ekonomiczny. 
              Polskie firmy płacą tu podatki, tworzą miejsca pracy, inwestują lokalnie 
              i budują innowacje w naszym kraju. Kiedy świadomie wybieramy ich usługi lub produkty, 
              przyczyniamy się do rozwoju całej gospodarki, co przekłada się na lepszy standard 
              życia nas wszystkich.
            </p>
          </div>

          {/* Block 3 */}
          <div className="bg-white rounded-2xl p-8 sm:p-10 border border-line">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center flex-shrink-0">
                <Globe2 className="w-6 h-6 text-ink" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-ink">Wolny wybór</h2>
            </div>
            <p className="text-ink-2 leading-relaxed text-sm sm:text-base">
              Nikogo nie bojkotujemy – otwarta gospodarka przynosi wiele korzyści i jest motorem postępu. 
              Chcemy jedynie, by polscy konsumenci mieli pełen obraz sytuacji i świadomość 
              tego kogo wspierają. Dlatego nasza strona podpowiada również 
              polskie alternatywy w poszczególnych branżach. Ostateczna decyzja 
              zawsze należy do Ciebie!
            </p>
          </div>

          {/* Block 4 */}
          <div className="bg-white rounded-2xl p-8 sm:p-10 border border-line">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-warm flex items-center justify-center flex-shrink-0">
                <HandCoins className="w-6 h-6 text-ink" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-ink">Jak utrzymuje się serwis</h2>
            </div>
            <p className="text-ink-2 leading-relaxed text-sm sm:text-base">
              Serwis utrzymuje się z dobrowolnego wsparcia czytelników, reklam Google oraz linków
              partnerskich do sklepów polskich firm. Reklamy są wyraźnie oznaczone, a linki partnerskie
              pojawiają się wyłącznie przy firmach z polskim kapitałem. Żadna firma nie może kupić
              werdyktu: klasyfikacja zawsze wynika z metodologii i publicznych rejestrów.
            </p>
          </div>

        </div>

      </div>
    </main>
  )
}
