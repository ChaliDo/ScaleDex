<p align="center">
  <img src="public/images/branding/scaledex-banner.png" alt="ScaleDex Banner" width="100%">
</p>

<h1 align="center">ScaleDex</h1>

<p align="center"><strong>Pokémon Scale World Collection Tracker</strong></p>
<p align="center">Track your figures. Complete your sets. Build your Scale World collection.</p>

<p align="center">
  <a href="https://scaledex-production.web.app">🌐 Live App</a>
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

The goal is simple: provide one place where collectors can browse the Pokémon Scale World catalogue, keep track of the figures they own, see what they are missing, monitor their progress across regions and sets, and view their collection even when an internet connection is unavailable.

ScaleDex is designed by a collector, for collectors.

**🌐 Live application:**  
https://scaledex-production.web.app

---

## ✨ Features

- 📦 Browse Pokémon Scale World sets
- 🔎 Search the figure catalogue
- ✅ Mark individual figures as owned
- 🧩 Track complete and incomplete sets
- 📊 View collection statistics and progress
- 🌍 Browse releases by Pokémon region
- 🖼️ Figure, set, and package images
- 📦 Support for package variants
- 👥 Add friends and view their collections
- 📴 Offline access to your last synchronized collection
- 📴 Offline access to previously synchronized friends' collections
- 🔄 Last synchronization information
- 📲 Installable as a Progressive Web App (PWA)
- 📱 Designed for phones, tablets, and desktop computers
- 🌙 Light and dark themes
- 🇬🇧 English and 🇹🇷 Turkish language support
- ☁️ Firebase Authentication and Cloud Firestore

---

## 📴 Offline Collection Access

One of the main goals of ScaleDex is to make your collection useful even when you do not have an internet connection.

After your collection has been synchronized while online, ScaleDex keeps a local snapshot of the latest successfully synchronized collection on your device.

This allows you to view your collection while offline.

Previously viewed and synchronized friends' collections can also be stored locally, allowing you to check their last synchronized collection while offline.

When viewing cached data, ScaleDex displays synchronization information so that you can tell when the locally stored collection was last updated.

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

It can be used directly in a browser or installed on supported phones, tablets, and computers for a more app-like experience.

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

As new figures, sets, packages, and product variations are officially announced, they can be added to the ScaleDex catalogue once sufficiently reliable product information and images become available.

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

There is no paid membership required to track your collection, browse the catalogue, or use the core collection features.

ScaleDex was created as a personal fan project and as a useful tool for fellow Pokémon Scale World collectors.

If you enjoy ScaleDex and would like to support the work behind it, there is no need to pay for the application.

A subscription to the **ChaliDo YouTube channel**, a like on a video, or joining the conversation in the comments is more than enough support. ❤️

---

## ▶️ ChaliDo on YouTube

I also create videos on the **ChaliDo YouTube channel**, including reviews and videos about **Pokémon Scale World figures**.

If ScaleDex is useful to you, feel free to visit the channel:

**▶️ YouTube:**  
https://www.youtube.com/c/chalido

Subscriptions, likes, comments, feedback, and discussions are always appreciated and help support both the channel and projects like ScaleDex.

---

## 🛠️ Built With

- React
- Vite
- Firebase Authentication
- Cloud Firestore
- JavaScript
- CSS
- Progressive Web App (PWA) technologies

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

Create a production build:

```bash
npm run build
```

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

ScaleDex is also made possible by the wider Pokémon Scale World collector community, whose shared knowledge helps document releases, package variations, figures, and other product details.

Thank you to everyone who shares information, photographs, corrections, and knowledge about the series.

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

Pokémon, Pokémon character names, Pokémon Scale World, related trademarks, product names, and imagery belong to their respective owners.

ScaleDex does not claim ownership of Pokémon, Pokémon Scale World, or any related intellectual property.

This project is intended solely as a free collection-management and catalogue tool for fans and collectors.

---

# 🇹🇷 Türkçe

## 🔴 ScaleDex Hakkında

**ScaleDex**, özellikle **Pokémon Scale World** figür serisi koleksiyoncuları için geliştirilmiş, ücretsiz, bağımsız ve hayran yapımı bir koleksiyon takip uygulamasıdır.

Amaç basit: Pokémon Scale World kataloğunu tek bir yerde görüntüleyebilmek, sahip olduğunuz figürleri işaretlemek, koleksiyonunuzda eksik olanları görmek, bölgeler ile setlerdeki ilerlemenizi takip etmek ve internet bağlantınız olmadığında bile koleksiyonunuza ulaşabilmek.

ScaleDex bir koleksiyoncudan, diğer koleksiyoncular için geliştirilmiştir.

**🌐 Canlı uygulama:**  
https://scaledex-production.web.app

---

## ✨ Özellikler

- 📦 Pokémon Scale World setlerini görüntüleme
- 🔎 Figür kataloğunda arama
- ✅ Sahip olunan figürleri işaretleme
- 🧩 Tamamlanan ve eksik setleri takip etme
- 📊 Koleksiyon istatistiklerini ve ilerlemeyi görüntüleme
- 🌍 Pokémon bölgelerine göre ürünleri görüntüleme
- 🖼️ Figür, set ve paket görselleri
- 📦 Fiziksel paket varyantları desteği
- 👥 Arkadaş ekleme ve arkadaş koleksiyonlarını görüntüleme
- 📴 Kendi koleksiyonunun son senkronize edilmiş haline çevrimdışı erişim
- 📴 Daha önce senkronize edilmiş arkadaş koleksiyonlarına çevrimdışı erişim
- 🔄 Son senkronizasyon bilgisini görüntüleme
- 📲 Progressive Web App (PWA) olarak kurulabilme
- 📱 Telefon, tablet ve bilgisayar desteği
- 🌙 Açık ve koyu tema
- 🇬🇧 İngilizce ve 🇹🇷 Türkçe dil desteği
- ☁️ Firebase Authentication ve Cloud Firestore

---

## 📴 Çevrimdışı Koleksiyon Erişimi

ScaleDex'in temel amaçlarından biri, internet bağlantınız olmadığında bile koleksiyonunuzun kullanılabilir olmasını sağlamaktır.

Koleksiyonunuz internet bağlantısı varken senkronize edildikten sonra ScaleDex, başarıyla senkronize edilen son koleksiyonun yerel bir kopyasını cihazınızda saklar.

Bu sayede internet bağlantınız olmadığında kendi koleksiyonunuzu görüntülemeye devam edebilirsiniz.

Daha önce görüntülenmiş ve senkronize edilmiş arkadaş koleksiyonları da cihazda saklanabilir. Böylece internet bağlantısı olmadığında arkadaşınızın koleksiyonunun son senkronize edilmiş halini görüntüleyebilirsiniz.

ScaleDex, yerel olarak saklanan verileri görüntülerken son senkronizasyon bilgisini de göstererek gördüğünüz koleksiyonun ne zaman güncellendiğini anlamanızı sağlar.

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

Koleksiyonunuzu takip etmek, kataloğu görüntülemek veya temel koleksiyon özelliklerini kullanmak için ücretli bir üyelik gerekmez.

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
- Firebase Authentication
- Cloud Firestore
- JavaScript
- CSS
- Progressive Web App (PWA) teknolojileri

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

Production build oluşturun:

```bash
npm run build
```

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