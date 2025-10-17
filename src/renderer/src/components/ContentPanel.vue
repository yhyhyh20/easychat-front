<!--  -->
<template>
  <div class="content-panel" :style="{'border-top':ShowTopBorder?'1px solid #ddd':'none'}">
    <div class="content-inner">
        <slot></slot>
    </div>
  </div>
</template>

<script setup>
const props=defineProps({//
    ShowTopBorder:{
        type:Boolean,
        default:false
    }
})
</script>

<style lang="scss" scoped>
.content-panel{
    overflow:auto;
 height: calc(100vh - 60px);
    .content-inner{
        margin:0px auto;
        width:400px;
    }
}
</style>
