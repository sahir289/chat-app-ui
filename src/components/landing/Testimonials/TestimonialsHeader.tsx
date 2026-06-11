export default function TestimonialsHeader() {
  return (
    <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#d8d8d8] bg-white px-3 py-1.5 text-[13px] font-medium text-[#4b4b4b] shadow-sm">
          <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-[#7962DD] to-[#A271F2] text-[12px] 2xl:text-[14px]" />
          Testimonials
        </div>

        <h2 className="mt-5 max-w-[420px] font-montserrat text-2xl md:text-[36px] xl:text-[48px] font-semibold leading-[1.05] text-[#242424]">
          What Our
          <br className="lg:block hidden" />
          Users Are Saying
        </h2>
      </div>

      <div className="max-w-[520px] lg:justify-self-end">
        <p className="font-montserrat font-normal text-[#71717B] text-[16px] 2xl:text-[18px] leading-[1.6] tracking-[-0.02em]">
          We receive appreciation for our product from our clients. Their words
          motivate us to keep innovating and inventing more.
        </p>
      </div>
    </div>
  );
}
