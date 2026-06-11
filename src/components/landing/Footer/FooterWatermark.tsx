import Image from "next/image";

export function FooterWatermark() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-100 flex justify-center overflow-hidden"
      aria-hidden="true"
    >
      <div className="relative h-[100px] w-full xl:translate-y-[18%] md:translate-y-[12%] lg:translate-y-[10%] md:h-[120px] lg:h-[150px] xl:h-[200px] 2xl:h-[210px]">
        {/* <Image
          src="/footerWatermark.png"
          alt="Mitra Varta Footer Watermark"
          fill
          className="object-contain object-bottom"
          draggable={false}
        /> */}
      </div>
    </div>
  );
}
