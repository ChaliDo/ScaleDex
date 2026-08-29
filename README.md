<p align="center">
  <img src="public/images/branding/scaledex-banner.png" alt="ScaleDex Banner" width="100%">
</p>

<h1 align="center">ScaleDex</h1>

<p align="center"><strong>Pokémon Scale World Collection Tracker</strong></p>
<p align="center">Track your figures. Complete your sets. Build your Scale World collection.</p>

<p align="center">
  <a href="https://scaledex-production.web.app">🌐 Live App</a>
  &nbsp;•&nbsp;
  <a href="https://github.com/ChaliDo/ScaleDex/releases/tag/v1.0.0">🏷️ v1.0.0</a>
  &nbsp;•&nbsp;
  <a href="#-english">🇬🇧 English</a>
  &nbsp;•&nbsp;
  <a href="#-türkçe">🇹🇷 Türkçe</a>
  &nbsp;•&nbsp;
  <a href="https://www.youtube.com/c/chalido">▶️ YouTube</a>
</p>

---

# 🇬🇧 English

## 🔴 About ScaleDex

**ScaleDex** is a free, independent, fan-made collection tracker designed specifically for collectors of the **Pokémon Scale World** figure series.

The goal is simple: provide one place where collectors can browse the Pokémon Scale World catalogue, track the figures, sets and packages they own, see what they are missing, monitor progress across regions and sets, connect with other collectors, and keep useful parts of their collection available even when an internet connection is unavailable.

ScaleDex is designed by a collector, for collectors.

**🌐 Live application:**  
https://scaledex-production.web.app

**🏷️ Latest release:**  
https://github.com/ChaliDo/ScaleDex/releases/tag/v1.0.0

---

## ✨ Features

### 📦 Catalogue & Collection Tracking

- Browse the Pokémon Scale World figure and set catalogue
- Browse releases by Pokémon region
- Search the figure catalogue
- View figure, set, package and box images
- View set contents and package variants
- Track individual figures, complete sets and physical packages
- Mark figures, sets and packages as owned
- Track multiple copies with **x0 / x1 / x2 quantity controls**
- Automatically account for quantities inherited from owned sets and packages
- Keep collection completion based on unique catalogue items, so duplicate copies do not inflate progress
- Track complete and incomplete sets
- Search and filter your collection by ownership status and item type
- View overall collection statistics and completion progress
- View progress by Pokémon region
- View progress by individual set
- Support announced and upcoming products without allowing unreleased items to be incorrectly marked as owned

### 🪪 Trainer Profile & Friends

- Unique **Trainer Code** for each collector
- Find collectors by Trainer Code
- Send, accept and decline friend requests
- Remove friends
- View friends' Trainer Cards
- View accepted friends' collections
- Customize your display name
- Select a favorite Pokémon
- Choose between multiple Trainer Card themes
- Use your Google profile image as your avatar
- Use the Scale World figure image of your favorite Pokémon as your avatar when available
- Copy your Trainer Code for easy sharing

### 💬 Real-Time Friend Messaging

- Real-time one-to-one text messaging between accepted friends
- Unread message counters
- Conversation history
- Up to 1000 characters per message
- Direct access to a friend's collection from the chat screen
- Mobile-friendly chat interface
- Messages cannot be edited or deleted in the first messaging version
- Messaging is blocked when users are no longer friends
- Firestore Security Rules restrict conversations to their participants and prevent sender impersonation

### 📴 Offline & PWA

- Offline access to the latest synchronized copy of your own collection
- Offline access to previously synchronized friends' collections
- Last synchronization information for cached collection data
- Catalogue images precached for reliable offline viewing
- Installable as a **Progressive Web App (PWA)**
- Works on supported phones, tablets and desktop computers

### 🎨 Interface & Languages

- Responsive phone, tablet and desktop layouts
- Desktop and mobile navigation
- Light theme
- Dark theme
- 🇬🇧 English interface
- 🇹🇷 Turkish interface

### ☁️ Cloud, Security & Quality

- Firebase Authentication
- Cloud Firestore synchronization
- Secure per-user collection storage
- Protected friend relationships and friend collection access
- Protected private conversations
- Firebase Hosting
- Route-based code splitting and lazy-loaded pages for a lighter initial application load
- GitHub Actions continuous integration
- Automatic `npm run lint` and `npm run build` checks on pushes to `main`

---

## 📴 Offline Collection Access

One of the main goals of ScaleDex is to make your collection useful even when you do not have an internet connection.

After your collection has been synchronized while online, ScaleDex keeps a local snapshot of the latest successfully synchronized collection on your device.

This allows you to view your collection while offline.

Previously viewed and synchronized friends' collections can also be stored locally, allowing you to check their last synchronized collection while offline.

When viewing cached data, ScaleDex displays synchronization information so that you can tell when the locally stored collection was last updated.

ScaleDex also precaches catalogue imagery so that previously available visual catalogue content remains useful offline. The project deliberately prioritizes reliable offline imagery over minimizing the PWA cache size.

### How it works

1. Open ScaleDex while connected to the internet.
2. Open your Collection page to synchronize your collection.
3. Open a friend's collection at least once while online if you want it available offline.
4. ScaleDex stores the latest successful collection snapshot on the device.
5. If the internet connection becomes unavailable, the stored snapshot can still be displayed.
6. When connectivity returns, ScaleDex can retrieve the latest data again.

> **Note:** Offline collections represent the most recently synchronized copy stored on that particular device. They are not live data while the device is offline.

---

## 📲 Install ScaleDex

ScaleDex is a **Progressive Web App (PWA)**.

It can be used directly in a browser or installed on supported phones, tablets and computers for a more app-like experience.

### Android

1. Open ScaleDex in **Google Chrome**.
2. Open the browser menu.
3. Select **Install app** or **Add to Home screen**.
4. Confirm the installation.
5. Launch ScaleDex from its icon on your home screen.

### iPhone & iPad

1. Open ScaleDex in **Safari**.
2. Tap the **Share** button.
3. Select **Add to Home Screen**.
4. Confirm by tapping **Add**.
5. Launch ScaleDex from the icon on your Home Screen.

### Desktop

On supported desktop browsers, ScaleDex can also be installed as a PWA.

Look for the browser's **Install** option while ScaleDex is open.

**Live application:**  
https://scaledex-production.web.app

---

## 🔄 Continuously Updated Catalogue

ScaleDex is designed to grow alongside the **Pokémon Scale World** series.

As new figures, sets, packages and product variations are officially announced, they can be added to the ScaleDex catalogue once sufficiently reliable product information and images become available.

This means ScaleDex is intended to remain a living catalogue rather than a finished, static database.

As the Pokémon Scale World lineup expands, collectors can continue tracking their collection using the same application.

---

## 🕒 Announced & Upcoming Releases

ScaleDex may include figures and sets that have been officially announced but have **not yet been released for sale**.

Upcoming products can be displayed in the catalogue so collectors can see what is coming next.

However, figures that have not yet been released **cannot be marked as owned or added to a collection through the normal collection system**.

Once the product has reached its release period and becomes available, collection tracking can be enabled for it.

This helps keep the catalogue informative without treating unreleased products as items that can already be owned.

---

## 🗺️ Regions

ScaleDex currently contains catalogue support for releases across:

**Kanto · Johto · Hoenn · Sinnoh · Unova · Kalos · Alola · Galar · Hisui · Paldea**

The catalogue will continue to expand as additional Pokémon Scale World products are announced and released.

---

## ❤️ Free Fan Project

ScaleDex is completely **free to use**.

There is no paid membership, premium tier or subscription required to track your collection, browse the catalogue, use offline access, add friends or use messaging.

ScaleDex was created as a personal fan project and as a useful tool for fellow Pokémon Scale World collectors.

If you enjoy ScaleDex and would like to support the work behind it, there is no need to pay for the application.

A subscription to the **ChaliDo YouTube channel**, a like on a video, or joining the conversation in the comments is more than enough support. ❤️

---

## ▶️ ChaliDo on YouTube

I also create videos on the **ChaliDo YouTube channel**, including reviews and videos about **Pokémon Scale World figures**.

If ScaleDex is useful to you, feel free to visit the channel:

**▶️ YouTube:**  
https://www.youtube.com/c/chalido

Subscriptions, likes, comments, feedback and discussions are always appreciated and help support both the channel and projects like ScaleDex.

---

## 🛠️ Built With

- React
- Vite
- JavaScript
- CSS
- Firebase Authentication
- Cloud Firestore
- Firebase Hosting
- Progressive Web App (PWA) technologies
- GitHub Actions

---

## 🚀 Running Locally

Clone the repository:

```bash
git clone https://github.com/ChaliDo/ScaleDex.git
```

Enter the project directory:

```bash
cd ScaleDex
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Run lint checks:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

---

## 🛡️ Continuous Integration

ScaleDex uses **GitHub Actions** to automatically validate changes pushed to the `main` branch.

The CI workflow runs:

```bash
npm ci
npm run lint
npm run build
```

This provides an additional safety check before future updates are considered complete.

---

## 🌐 Deployment

ScaleDex is deployed using **Firebase Hosting**.

**Live application:**  
https://scaledex-production.web.app

---

## 🙏 Acknowledgements

Special thanks to the contributors and editors of the **NamuWiki Pokémon Scale World page**.

The information collected there was a very helpful reference while researching and organizing the Pokémon Scale World product catalogue for ScaleDex.

**Reference:**  
https://en.namu.wiki/w/%ED%8F%AC%EC%BC%93%EB%AA%AC%20%EC%8A%A4%EC%BC%80%EC%9D%BC%20%EC%9B%94%EB%93%9C

ScaleDex is also made possible by the wider Pokémon Scale World collector community, whose shared knowledge helps document releases, package variations, figures and other product details.

Thank you to everyone who shares information, photographs, corrections and knowledge about the series.

---

## 🤝 Contributions & Corrections

ScaleDex is a collector-driven project.

If you notice incorrect catalogue information, a missing figure or set, an incorrect image, a missing package variant, or a typo/translation issue, feel free to open an issue or contribute a correction through GitHub.

Collector knowledge is especially valuable for keeping the catalogue accurate as new releases appear.

**GitHub:**  
https://github.com/ChaliDo/ScaleDex

---

## ⚠️ Disclaimer

**ScaleDex is an independent, unofficial, fan-made project created for Pokémon Scale World collectors.**

ScaleDex is not affiliated with, endorsed by, sponsored by, or officially associated with **The Pokémon Company, Nintendo, Game Freak, Creatures Inc., Bandai, or Bandai Spirits**.

Pokémon, Pokémon character names, Pokémon Scale World, related trademarks, product names and imagery belong to their respective owners.

ScaleDex does not claim ownership of Pokémon, Pokémon Scale World or any related intellectual property.

This project is intended solely as a free collection-management and catalogue tool for fans and collectors.

---

# 🇹🇷 Türkçe

## 🔴 ScaleDex Hakkında

**ScaleDex**, özellikle **Pokémon Scale World** figür serisi koleksiyoncuları için geliştirilmiş, ücretsiz, bağımsız ve hayran yapımı bir koleksiyon takip uygulamasıdır.

Amaç basit: Pokémon Scale World kataloğunu tek bir yerde görüntülemek, sahip olduğunuz figür, set ve paketleri takip etmek, eksikleri görmek, bölge ve set bazındaki ilerlemeyi izlemek, diğer koleksiyoncularla bağlantı kurmak ve internet bağlantısı olmadığında bile koleksiyonun önemli bölümlerine ulaşabilmek.

ScaleDex bir koleksiyoncudan, diğer koleksiyoncular için geliştirilmiştir.

**🌐 Canlı uygulama:**  
https://scaledex-production.web.app

**🏷️ Son sürüm:**  
https://github.com/ChaliDo/ScaleDex/releases/tag/v1.0.0

---

## ✨ Özellikler

### 📦 Katalog & Koleksiyon Takibi

- Pokémon Scale World figür ve set kataloğunu görüntüleme
- Pokémon bölgelerine göre ürünleri görüntüleme
- Figür kataloğunda arama
- Figür, set, paket ve kutu görselleri
- Set içerikleri ve fiziksel paket varyantları
- Figür, set ve paket sahipliğini ayrı ayrı takip etme
- Figür, set ve paketlerde **x0 / x1 / x2 adet takibi**
- Sahip olunan set ve paketlerin içerdiği figürlerde adet bilgisini otomatik hesaba katma
- Aynı üründen birden fazla kopyanın koleksiyon tamamlama yüzdesini yapay olarak artırmaması
- Tamamlanan ve eksik setleri takip etme
- Koleksiyonda arama yapma
- Sahiplik durumu ve ürün türüne göre filtreleme
- Genel koleksiyon istatistikleri ve tamamlanma oranı
- Bölge bazında ilerleme
- Set bazında ilerleme
- Duyurulmuş ve yaklaşan ürünleri katalogda gösterme
- Henüz satışa çıkmamış ürünlerin yanlışlıkla sahip olunan ürün olarak işaretlenmesini engelleme

### 🪪 Trainer Profili & Arkadaşlar

- Her koleksiyoncu için benzersiz **Trainer Code**
- Trainer Code ile koleksiyoncu arama
- Arkadaşlık isteği gönderme
- Gelen arkadaşlık isteklerini kabul etme veya reddetme
- Arkadaş silme
- Arkadaşların Trainer Card'larını görüntüleme
- Kabul edilmiş arkadaşların koleksiyonlarını görüntüleme
- Görünen isim özelleştirme
- Favori Pokémon seçme
- Birden fazla Trainer Card teması
- Google profil fotoğrafını avatar olarak kullanma
- Mevcut olduğunda favori Pokémon'un Scale World figür görselini avatar olarak kullanma
- Trainer Code'u kolay paylaşım için kopyalama

### 💬 Gerçek Zamanlı Arkadaş Mesajlaşması

- Kabul edilmiş arkadaşlar arasında gerçek zamanlı birebir metin mesajlaşması
- Okunmamış mesaj sayaçları
- Konuşma geçmişi
- Mesaj başına en fazla 1000 karakter
- Sohbet ekranından arkadaş koleksiyonuna doğrudan geçiş
- Mobil uyumlu sohbet arayüzü
- İlk mesajlaşma sürümünde mesaj düzenleme ve silme kapalıdır
- Arkadaşlık sona erdiğinde yeni mesaj gönderimi engellenir
- Firestore Security Rules yalnızca konuşmanın katılımcılarına erişim verir ve başka bir kullanıcı adına mesaj göndermeyi engeller

### 📴 Çevrimdışı Kullanım & PWA

- Kendi koleksiyonunun son senkronize edilmiş haline çevrimdışı erişim
- Daha önce senkronize edilmiş arkadaş koleksiyonlarına çevrimdışı erişim
- Önbellekteki koleksiyonlar için son senkronizasyon bilgisi
- Katalog görsellerinin güvenilir çevrimdışı kullanım için önbelleğe alınması
- **Progressive Web App (PWA)** olarak kurulabilme
- Desteklenen telefon, tablet ve bilgisayarlarda uygulama benzeri kullanım

### 🎨 Arayüz & Dil

- Telefon, tablet ve masaüstü uyumlu responsive tasarım
- Masaüstü ve mobil navigasyon
- Açık tema
- Koyu tema
- 🇬🇧 İngilizce arayüz
- 🇹🇷 Türkçe arayüz

### ☁️ Bulut, Güvenlik & Kalite

- Firebase Authentication
- Cloud Firestore senkronizasyonu
- Kullanıcıya özel güvenli koleksiyon verileri
- Korunan arkadaşlık ilişkileri ve arkadaş koleksiyonları
- Korunan özel konuşmalar
- Firebase Hosting
- Daha hafif başlangıç yükü için route-based code splitting ve lazy-loaded sayfalar
- GitHub Actions sürekli entegrasyon
- `main` branch'ine yapılan push'larda otomatik `npm run lint` ve `npm run build` kontrolleri

---

## 📴 Çevrimdışı Koleksiyon Erişimi

ScaleDex'in temel amaçlarından biri, internet bağlantınız olmadığında bile koleksiyonunuzun kullanılabilir olmasını sağlamaktır.

Koleksiyonunuz internet bağlantısı varken senkronize edildikten sonra ScaleDex, başarıyla senkronize edilen son koleksiyonun yerel bir kopyasını cihazınızda saklar.

Bu sayede internet bağlantınız olmadığında kendi koleksiyonunuzu görüntülemeye devam edebilirsiniz.

Daha önce görüntülenmiş ve senkronize edilmiş arkadaş koleksiyonları da cihazda saklanabilir. Böylece internet bağlantısı olmadığında arkadaşınızın koleksiyonunun son senkronize edilmiş halini görüntüleyebilirsiniz.

ScaleDex, yerel olarak saklanan verileri görüntülerken son senkronizasyon bilgisini de göstererek gördüğünüz koleksiyonun ne zaman güncellendiğini anlamanızı sağlar.

Katalog görselleri de güvenilir çevrimdışı görüntüleme için önbelleğe alınır. ScaleDex, PWA önbelleğini mümkün olduğunca küçültmek yerine çevrimdışıyken görsellerin kullanılabilir kalmasını önceliklendirir.

### Nasıl çalışır?

1. İnternet bağlantınız varken ScaleDex'i açın.
2. Kendi Collection/Koleksiyon sayfanızı açarak koleksiyonun senkronize edilmesini sağlayın.
3. Çevrimdışı görüntülemek istediğiniz arkadaşınızın koleksiyonunu internet bağlantısı varken en az bir kez açın.
4. ScaleDex son başarılı koleksiyon kaydını cihazda saklar.
5. İnternet bağlantısı kesildiğinde bu kayıt görüntülenmeye devam edebilir.
6. İnternet bağlantısı geri geldiğinde ScaleDex tekrar güncel verilere ulaşabilir.

> **Not:** Çevrimdışı görüntülenen koleksiyon, kullanılan cihazda en son başarıyla senkronize edilmiş kopyadır. Cihaz çevrimdışıyken görüntülenen bilgiler canlı veri değildir.

---

## 📲 ScaleDex'i Cihaza Kurma

ScaleDex bir **Progressive Web App (PWA)** olarak hazırlanmıştır.

Doğrudan internet tarayıcısından kullanılabileceği gibi desteklenen telefon, tablet ve bilgisayarlara uygulama benzeri bir deneyim için kurulabilir.

### Android

1. ScaleDex'i **Google Chrome** ile açın.
2. Tarayıcı menüsünü açın.
3. **Uygulamayı yükle** veya **Ana ekrana ekle** seçeneğine dokunun.
4. Kurulumu onaylayın.
5. Ana ekranınıza eklenen ScaleDex ikonundan uygulamayı açın.

### iPhone & iPad

1. ScaleDex'i **Safari** ile açın.
2. **Paylaş** butonuna dokunun.
3. **Ana Ekrana Ekle (Add to Home Screen)** seçeneğini seçin.
4. **Ekle (Add)** diyerek işlemi onaylayın.
5. Ana ekranınızdaki ScaleDex ikonundan uygulamayı açın.

### Bilgisayar

Desteklenen masaüstü tarayıcılarında ScaleDex PWA olarak bilgisayara da kurulabilir.

ScaleDex açıkken tarayıcınızın **Install / Uygulamayı yükle** seçeneğini kullanabilirsiniz.

**Canlı uygulama:**  
https://scaledex-production.web.app

---

## 🔄 Sürekli Güncellenen Katalog

ScaleDex, **Pokémon Scale World** serisiyle birlikte büyüyecek şekilde tasarlanmıştır.

Yeni figürler, setler, paketler ve ürün varyasyonları resmi olarak duyuruldukça, yeterli ve güvenilir ürün bilgileri ile görselleri mevcut olduğunda ScaleDex kataloğuna eklenebilir.

Bu nedenle ScaleDex tamamlanıp bir kenara bırakılmış sabit bir veritabanı değil, Pokémon Scale World serisiyle birlikte gelişmesi amaçlanan yaşayan bir katalogdur.

Pokémon Scale World ürün yelpazesi genişledikçe koleksiyonunuzu aynı uygulama üzerinden takip etmeye devam edebilirsiniz.

---

## 🕒 Duyurulan ve Yakında Çıkacak Ürünler

ScaleDex kataloğunda resmi olarak duyurulmuş ancak **henüz satışa çıkmamış** figür ve setler de yer alabilir.

Bu ürünler, koleksiyoncuların gelecekte çıkacak Scale World ürünlerini görebilmesi amacıyla katalogda gösterilebilir.

Ancak henüz satışa çıkmamış figürler **normal koleksiyon sistemi üzerinden sahip olunan ürün olarak işaretlenemez veya koleksiyona eklenemez**.

Ürün çıkış dönemine ulaştığında ve satışa sunulduğunda koleksiyon takibi aktif hale getirilebilir.

Böylece ScaleDex yaklaşan ürünleri gösterebilirken, henüz piyasaya çıkmamış bir ürünü sahip olunabilir bir koleksiyon parçası olarak değerlendirmez.

---

## 🗺️ Bölgeler

ScaleDex şu anda aşağıdaki bölgelerde yayınlanan Pokémon Scale World ürünleri için katalog desteği sunmaktadır:

**Kanto · Johto · Hoenn · Sinnoh · Unova · Kalos · Alola · Galar · Hisui · Paldea**

Yeni Pokémon Scale World ürünleri duyuruldukça ve yayınlandıkça katalog genişletilmeye devam edecektir.

---

## ❤️ Ücretsiz Fan Projesi

ScaleDex tamamen **ücretsizdir**.

Koleksiyonunuzu takip etmek, kataloğu görüntülemek, çevrimdışı erişimi kullanmak, arkadaş eklemek veya mesajlaşmak için ücretli üyelik, premium paket ya da abonelik gerekmez.

ScaleDex kişisel bir fan projesi ve Pokémon Scale World koleksiyoncuları için faydalı bir araç olması amacıyla geliştirilmiştir.

ScaleDex'i beğendiyseniz ve projeye destek olmak isterseniz uygulama için herhangi bir ödeme yapmanıza gerek yoktur.

**ChaliDo YouTube kanalına abone olmak**, videolara bir beğeni bırakmak veya yorumlarda sohbete katılmak fazlasıyla yeterli bir destektir. ❤️

---

## ▶️ YouTube'da ChaliDo

**ChaliDo YouTube kanalında**, **Pokémon Scale World figür incelemeleri** dahil olmak üzere çeşitli videolar hazırlıyorum.

ScaleDex işinize yaradıysa kanala da göz atabilirsiniz:

**▶️ YouTube:**  
https://www.youtube.com/c/chalido

Abonelikler, beğeniler, yorumlar, geri bildirimler ve sohbetler her zaman makbule geçer ve hem kanala hem de ScaleDex gibi projelere destek olur.

---

## 🛠️ Kullanılan Teknolojiler

- React
- Vite
- JavaScript
- CSS
- Firebase Authentication
- Cloud Firestore
- Firebase Hosting
- Progressive Web App (PWA) teknolojileri
- GitHub Actions

---

## 🚀 Yerel Olarak Çalıştırma

Projeyi klonlayın:

```bash
git clone https://github.com/ChaliDo/ScaleDex.git
```

Proje klasörüne girin:

```bash
cd ScaleDex
```

Bağımlılıkları yükleyin:

```bash
npm install
```

Geliştirme sunucusunu başlatın:

```bash
npm run dev
```

Lint kontrollerini çalıştırın:

```bash
npm run lint
```

Production build oluşturun:

```bash
npm run build
```

---

## 🛡️ Sürekli Entegrasyon

ScaleDex, `main` branch'ine gönderilen değişiklikleri otomatik doğrulamak için **GitHub Actions** kullanır.

CI workflow şu komutları çalıştırır:

```bash
npm ci
npm run lint
npm run build
```

Bu yapı gelecekteki güncellemeler tamamlanmadan önce ek bir güvenlik kontrolü sağlar.

---

## 🌐 Yayın

ScaleDex **Firebase Hosting** üzerinde yayınlanmaktadır.

**Canlı uygulama:**  
https://scaledex-production.web.app

---

## 🙏 Teşekkürler

**NamuWiki Pokémon Scale World sayfasının** katkıda bulunanlarına ve editörlerine özel olarak teşekkür ederim.

Burada derlenen bilgiler, ScaleDex için Pokémon Scale World ürün kataloğunu araştırırken ve düzenlerken oldukça faydalı bir referans oldu.

**Kaynak:**  
https://en.namu.wiki/w/%ED%8F%AC%EC%BC%93%EB%AA%AC%20%EC%8A%A4%EC%BC%80%EC%9D%BC%20%EC%9B%94%EB%93%9C

Ayrıca ürünler, paket varyasyonları, figürler ve diğer ürün detayları hakkında bilgi paylaşarak Pokémon Scale World arşivinin gelişmesine katkı sağlayan koleksiyoncu topluluğuna teşekkürler.

Seri hakkında bilgi, fotoğraf ve düzeltme paylaşan herkese ayrıca teşekkür ederim.

---

## 🤝 Katkılar & Düzeltmeler

ScaleDex koleksiyoncu odaklı bir projedir.

Hatalı katalog bilgisi, eksik figür veya set, yanlış görsel, eksik paket varyantı ya da yazım/çeviri hatası fark ederseniz GitHub üzerinden issue açabilir veya düzeltme için katkıda bulunabilirsiniz.

Özellikle yeni ürünler çıktıkça koleksiyoncuların bilgisi kataloğun doğru ve güncel tutulması için oldukça değerlidir.

**GitHub:**  
https://github.com/ChaliDo/ScaleDex

---

## ⚠️ Yasal Uyarı

**ScaleDex, Pokémon Scale World koleksiyoncuları için geliştirilmiş bağımsız, resmi olmayan ve hayran yapımı bir projedir.**

ScaleDex; **The Pokémon Company, Nintendo, Game Freak, Creatures Inc., Bandai veya Bandai Spirits** ile bağlantılı değildir, bu şirketler tarafından desteklenmemekte, sponsor olunmamakta veya resmi olarak onaylanmamaktadır.

Pokémon, Pokémon karakter isimleri, Pokémon Scale World, ilgili ticari markalar, ürün isimleri ve görseller kendi hak sahiplerine aittir.

ScaleDex; Pokémon, Pokémon Scale World veya bunlarla ilişkili herhangi bir fikri mülkiyet üzerinde hak iddia etmez.

Bu proje yalnızca hayranlar ve koleksiyoncular için hazırlanmış ücretsiz bir koleksiyon yönetimi ve katalog aracıdır.

---

<p align="center">
  <img src="public/images/branding/scaledex-logo-transparent.png" alt="ScaleDex Logo" width="90">
</p>

<p align="center">
  <strong>ScaleDex</strong><br>
  Track. Collect. Discover.
</p>
