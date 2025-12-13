import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const PrivacyPolicy = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Privacy Policy | Rovic Rodriguez';
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-light)' }}>
      <div className="container" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        {/* Back Button */}
        <Link 
          to="/" 
          className="flex items-center gap-2 mb-8 hover:opacity-70 transition-all font-tech"
          style={{ color: 'var(--text-light)' }}
        >
          <ArrowLeft size={20} />
          Back to Home
        </Link>

        <h1 className="text-4xl font-bold mb-8">Privacy Policy - Rovic Rod</h1>
        
        <p className="mb-6 opacity-80">
          Effective Date: 12/13/2025
        </p>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">1. INTRODUCTION</h2>
          <p className="mb-4 opacity-90 leading-relaxed">
            This Privacy Policy describes how Rovic Rod ("we," "us," or "our") collects, uses, and discloses your personal information when you use our website and blog (the "Service").
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            We are committed to protecting your personal information and your right to privacy. When you visit our website and blog and use our products, you trust us with your personal information. We take your privacy very seriously. In this Privacy Policy, we seek to explain to you in the clearest way possible what information we collect, how we use it, and what rights you have in relation to it.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            This Privacy Policy applies to all information collected through our website and blog, as well as any related services, sales, marketing, or events.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            Please read this Privacy Policy carefully as it will help you understand what we do with the information we collect.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">2. DEFINITIONS</h2>
          <p className="mb-4 opacity-90 leading-relaxed">
            To help explain things as clearly as possible in this Privacy Policy, every time any of these terms are referenced, they are strictly defined as:
          </p>
          <ul className="list-disc pl-6 mb-4 opacity-90 leading-relaxed">
            <li className="mb-2">
              <strong>Cookie:</strong> a small file placed on your device to enable certain features and functionality.
            </li>
            <li className="mb-2">
              <strong>Company:</strong> when this policy mentions "Company," "we," "us," or "our," it refers to Rovic Rod.
            </li>
            <li className="mb-2">
              <strong>Country:</strong> where Rovic Rod or the owners/founders of Rovic Rod are based, in this case Philippines.
            </li>
            <li className="mb-2">
              <strong>Customer:</strong> refers to the company, organization, or person that signs up to use the Rovic Rod Service.
            </li>
            <li className="mb-2">
              <strong>Device:</strong> any internet-connected device such as a phone, tablet, computer, or any other device that can be used to visit Rovic Rod and use the services.
            </li>
            <li className="mb-2">
              <strong>Personal Data:</strong> any information that directly, indirectly, or in connection with other information allows for the identification of a natural person.
            </li>
            <li className="mb-2">
              <strong>Service:</strong> refers to the website and blog provided by Rovic Rod as described in the relative terms and on this platform.
            </li>
            <li className="mb-2">
              <strong>Third-party service:</strong> refers to advertisers, contest sponsors, promotional and marketing partners, and others who provide our content or whose products or services we think may interest you.
            </li>
            <li className="mb-2">
              <strong>Website:</strong> Rovic Rod's site, which can be accessed via{' '}
              <a 
                href="https://rovicrodriguez.vercel.app/" 
                className="underline hover:opacity-70 transition-all"
                style={{ color: 'var(--text-light)' }}
                target="_blank"
                rel="noopener noreferrer"
              >
                https://rovicrodriguez.vercel.app/
              </a>.
            </li>
            <li className="mb-2">
              <strong>You:</strong> a person or entity that is registered with Rovic Rod to use the Services.
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">3. INFORMATION WE COLLECT</h2>
          <p className="mb-4 opacity-90 leading-relaxed">
            We collect several different types of information for various purposes to provide and improve our Service to you.
          </p>
          
          <h3 className="text-xl font-bold mb-3 mt-6">3.5 Tracking Technologies and Cookies</h3>
          <p className="mb-4 opacity-90 leading-relaxed">
            We use cookies and similar tracking technologies to track the activity on our Service and hold certain information.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            Cookies are files with a small amount of data which may include an anonymous unique identifier. Cookies are sent to your browser from a website and stored on your device. Tracking technologies also used are beacons, tags, and scripts to collect and track information and to improve and analyze our Service.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our Service.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            Examples of Cookies we use:
          </p>
          <ul className="list-disc pl-6 mb-4 opacity-90 leading-relaxed">
            <li className="mb-2">
              <strong>Session Cookies:</strong> We use Session Cookies to operate our Service.
            </li>
            <li className="mb-2">
              <strong>Preference Cookies:</strong> We use Preference Cookies to remember your preferences and various settings.
            </li>
            <li className="mb-2">
              <strong>Security Cookies:</strong> We use Security Cookies for security purposes.
            </li>
            <li className="mb-2">
              <strong>Advertising Cookies:</strong> Advertising Cookies are used to serve you with advertisements that may be relevant to you and your interests.
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">4. HOW WE USE YOUR INFORMATION</h2>
          <p className="mb-4 opacity-90 leading-relaxed">
            Rovic Rod uses the collected data for various purposes:
          </p>
          <ul className="list-disc pl-6 mb-4 opacity-90 leading-relaxed">
            <li className="mb-2">To provide and maintain our Service</li>
            <li className="mb-2">To notify you about changes to our Service</li>
            <li className="mb-2">To allow you to participate in interactive features of our Service when you choose to do so</li>
            <li className="mb-2">To provide customer support</li>
            <li className="mb-2">To gather analysis or valuable information so that we can improve our Service</li>
            <li className="mb-2">To monitor the usage of our Service</li>
            <li className="mb-2">To detect, prevent and address technical issues</li>
            <li className="mb-2">To fulfill any other purpose for which you provide it</li>
            <li className="mb-2">To provide you with news, special offers and general information about other goods, services and events which we offer that are similar to those that you have already purchased or enquired about unless you have opted not to receive such information</li>
            <li className="mb-2">In any other way we may describe when you provide the information</li>
            <li className="mb-2">For any other purpose with your consent</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">6. RETENTION OF YOUR PERSONAL DATA</h2>
          <p className="mb-4 opacity-90 leading-relaxed">
            Rovic Rod will retain your Personal Data only for as long as is necessary for the purposes set out in this Privacy Policy. We will retain and use your Personal Data to the extent necessary to comply with our legal obligations (for example, if we are required to retain your data to comply with applicable laws), resolve disputes, and enforce our legal agreements and policies.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            Rovic Rod will also retain Usage Data for internal analysis purposes. Usage Data is generally retained for a shorter period of time, except when this data is used to strengthen the security or to improve the functionality of our Service, or we are legally obligated to retain this data for longer time periods.
          </p>
          
          <h3 className="text-xl font-bold mb-3 mt-6">6.1 Data Retention for Physical Goods</h3>
          <p className="mb-4 opacity-90 leading-relaxed">
            For orders involving physical goods, we retain your shipping and billing information, including your name, address, and contact details, as necessary to fulfill your order, process returns, manage warranty claims, and comply with tax, legal, and regulatory obligations. This information may be retained for a longer period than other personal data to ensure proper delivery of goods and to handle any post-purchase issues that may arise.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">7. TRANSFER OF YOUR PERSONAL DATA</h2>
          <p className="mb-4 opacity-90 leading-relaxed">
            Your information, including Personal Data, may be transferred to — and maintained on — computers located outside of your state, province, country or other governmental jurisdiction where the data protection laws may differ from those of your jurisdiction.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            If you are located outside Philippines and choose to provide information to us, please note that we transfer the data, including Personal Data, to Philippines and process it there.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            Your consent to this Privacy Policy followed by your submission of such information represents your agreement to that transfer.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            Rovic Rod will take all steps reasonably necessary to ensure that your data is treated securely and in accordance with this Privacy Policy and no transfer of your Personal Data will take place to an organization or a country unless there are adequate controls in place including the security of your data and other personal information.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">8. DISCLOSURE OF YOUR PERSONAL DATA</h2>
          
          <h3 className="text-xl font-bold mb-3">Business Transactions:</h3>
          <p className="mb-4 opacity-90 leading-relaxed">
            If Rovic Rod is involved in a merger, acquisition or asset sale, your Personal Data may be transferred. We will provide notice before your Personal Data is transferred and becomes subject to a different Privacy Policy.
          </p>
          
          <h3 className="text-xl font-bold mb-3">Disclosure for Law Enforcement:</h3>
          <p className="mb-4 opacity-90 leading-relaxed">
            Under certain circumstances, Rovic Rod may be required to disclose your Personal Data if required to do so by law or in response to valid requests by public authorities (e.g. a court or a government agency).
          </p>
          
          <h3 className="text-xl font-bold mb-3">Legal Requirements:</h3>
          <p className="mb-4 opacity-90 leading-relaxed">
            Rovic Rod may disclose your Personal Data in the good faith belief that such action is necessary to:
          </p>
          <ul className="list-disc pl-6 mb-4 opacity-90 leading-relaxed">
            <li className="mb-2">Comply with a legal obligation</li>
            <li className="mb-2">Protect and defend the rights or property of Rovic Rod</li>
            <li className="mb-2">Prevent or investigate possible wrongdoing in connection with the Service</li>
            <li className="mb-2">Protect the personal safety of users of the Service or the public</li>
            <li className="mb-2">Protect against legal liability</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">10. SECURITY OF YOUR PERSONAL DATA</h2>
          <p className="mb-4 opacity-90 leading-relaxed">
            The security of your Personal Data is important to us, but remember that no method of transmission over the Internet, or method of electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your Personal Data, we cannot guarantee its absolute security.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">11. CHILDREN'S PRIVACY</h2>
          <p className="mb-4 opacity-90 leading-relaxed">
            Our Service does not address anyone under the age of 13. We do not knowingly collect personally identifiable information from anyone under the age of 13. If you are a parent or guardian and you are aware that your child has provided us with Personal Data, please contact us. If we become aware that we have collected Personal Data from anyone under the age of 13 without verification of parental consent, we take steps to remove that information from our servers.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            If we need to rely on consent as a legal basis for processing your information and your country requires consent from a parent, we may require your parent's consent before we collect and use that information.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">12. YOUR DATA PROTECTION RIGHTS</h2>
          <p className="mb-4 opacity-90 leading-relaxed">
            Depending on your location and applicable laws, you may have certain rights regarding your personal information, including rights to access, correct, delete, or restrict use of your information. We honor these rights regardless of your location and are committed to providing reasonable access to the information that you have shared with us.
          </p>
          
          <h3 className="text-xl font-bold mb-3 mt-6">12.1 General Data Access & Deletion Rights</h3>
          <p className="mb-4 opacity-90 leading-relaxed">
            Regardless of your location, you can make the following requests regarding your personal data:
          </p>
          <ul className="list-disc pl-6 mb-4 opacity-90 leading-relaxed">
            <li className="mb-2">
              <strong>Access Your Data:</strong> You can request a copy of the personal information we have about you. We will provide this information in a structured, commonly used, and machine-readable format.
            </li>
            <li className="mb-2">
              <strong>Delete Your Data:</strong> You can request that we delete your personal information from our systems. We will comply with this request unless there is a legal requirement for us to keep certain information.
            </li>
          </ul>
          <p className="mb-4 opacity-90 leading-relaxed">
            To submit a data access or deletion request, please contact us using the contact information provided at the end of this Privacy Policy. We will respond to your request within 30 days. We may need to verify your identity before processing your request.
          </p>
          
          <h3 className="text-xl font-bold mb-3 mt-6">12.6 Other Jurisdictions</h3>
          <p className="mb-4 opacity-90 leading-relaxed">
            Many countries around the world have adopted comprehensive data protection laws that provide various rights to individuals regarding their personal data. Even if we haven't specifically listed your country's laws, we're committed to respecting your rights to access and delete your personal information wherever you are located.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            If you have any questions about exercising your data rights, please contact us using the information provided in the "Contact Us" section below.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">13. SERVICE PROVIDERS</h2>
          <p className="mb-4 opacity-90 leading-relaxed">
            We may employ third-party companies and individuals to facilitate our Service ("Service Providers"), to provide the Service on our behalf, to perform Service-related services or to assist us in analyzing how our Service is used.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            These third parties have access to your Personal Data only to perform these tasks on our behalf and are obligated not to disclose or use it for any other purpose.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">14. LINKS TO OTHER SITES</h2>
          <p className="mb-4 opacity-90 leading-relaxed">
            Our Service may contain links to other sites that are not operated by us. If you click on a third party link, you will be directed to that third party's site. We strongly advise you to review the Privacy Policy of every site you visit.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            We have no control over and assume no responsibility for the content, privacy policies or practices of any third party sites or services.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">15. CHANGES TO THIS PRIVACY POLICY</h2>
          <p className="mb-4 opacity-90 leading-relaxed">
            We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            We will let you know via email and/or a prominent notice on our Service, prior to the change becoming effective and update the "effective date" at the top of this Privacy Policy.
          </p>
          <p className="mb-4 opacity-90 leading-relaxed">
            You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">16. CONTACT US</h2>
          <p className="mb-4 opacity-90 leading-relaxed">
            If you have any questions about this Privacy Policy, please contact us:
          </p>
          <ul className="list-disc pl-6 mb-4 opacity-90 leading-relaxed">
            <li className="mb-2">
              By email:{' '}
              <a 
                href="mailto:rovic.rodriguez@proton.me" 
                className="underline hover:opacity-70 transition-all"
                style={{ color: 'var(--text-light)' }}
              >
                rovic.rodriguez@proton.me
              </a>
            </li>
            <li className="mb-2">
              By visiting this page on our website:{' '}
              <a 
                href="https://rovicrodriguez.vercel.app/privacy-policy" 
                className="underline hover:opacity-70 transition-all"
                style={{ color: 'var(--text-light)' }}
                target="_blank"
                rel="noopener noreferrer"
              >
                https://rovicrodriguez.vercel.app/privacy-policy
              </a>
            </li>
            <li className="mb-2">By phone number: [Not provided]</li>
            <li className="mb-2">By mail: Imus City, Cavite</li>
          </ul>
        </section>

        {/* Footer */}
        <div className="border-t border-gray-700 pt-8 mt-8 text-center">
          <p className="opacity-50 font-tech text-sm">
            © {new Date().getFullYear()} Rovic. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
