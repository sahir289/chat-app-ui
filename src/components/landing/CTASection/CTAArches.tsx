export default function CTAArches() {
    return (
        <div className="absolute bottom-0 left-1/2 z-0 flex -translate-x-1/2 items-end justify-center">
            {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                    key={item}
                    className="mx-[6px] rounded-t-full border-[8px] border-b-0 border-[#f7df88] opacity-90"
                    style={{
                        width: `${120 + item * 36}px`,
                        height: `${140 + item * 42}px`,
                    }}
                />
            ))}
        </div>
    );
}