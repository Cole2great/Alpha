export default function LegalPage() {
  return (
    <div className="container mx-auto px-4 py-12 lg:py-20 max-w-4xl">
      <h1 className="text-4xl font-bold font-display mb-8">Legal Documents</h1>
      
      <div className="space-y-12">
        <section>
          <h2 className="text-2xl font-bold mb-4">Terms & Conditions</h2>
          <div className="prose dark:prose-invert text-muted-foreground">
            <p>Welcome to Alpha Markets. By accessing our services, you agree to these terms.</p>
            <p>1. Services provided include CFD trading on various assets.</p>
            <p>2. You must be over 18 years of age to use our services.</p>
            <p>...</p>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">Risk Disclosure</h2>
          <div className="p-6 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive-foreground">
            <p className="font-bold mb-2">High Risk Warning:</p>
            <p>
              CFDs are complex instruments and come with a high risk of losing money rapidly due to leverage. 
              74-89% of retail investor accounts lose money when trading CFDs with this provider. 
              You should consider whether you understand how CFDs work and whether you can afford to take the high risk of losing your money.
            </p>
          </div>
        </section>
        
        <section>
          <h2 className="text-2xl font-bold mb-4">Privacy Policy</h2>
          <div className="prose dark:prose-invert text-muted-foreground">
            <p>We value your privacy and are committed to protecting your personal data.</p>
            <p>...</p>
          </div>
        </section>
      </div>
    </div>
  );
}
