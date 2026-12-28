ARCH:=aarch64
SUBTARGET:=zx279133
BOARDNAME:=ZX279133 / ZX279132 based boards
CPU_TYPE:=cortex-a53
FEATURES+=audio
KERNELNAME:=Image dtbs

# Hardware-minimal defaults for this SoC. Standard OpenWrt router defaults
# (dnsmasq, firewall4, nftables, kmod-nft-offload, PPP, odhcp etc.) come from
# DEVICE_TYPE:=router in the parent target Makefile. Optional acceleration,
# tunnel, crypto, diagnostic and UI packages remain opt-in.
DEFAULT_PACKAGES += \
	kmod-zte-npu

define Target/Description
	Build squashfs firmware and initramfs FIT images for the ZTE ZX279133 SoC family.
endef
