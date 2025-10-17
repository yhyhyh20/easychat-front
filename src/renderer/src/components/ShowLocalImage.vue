<!-- 搜索被显示的图片=>获取图片 -->
<template>
  <div class="image-panel" @click="showImageHandler">
    <el-image :src="serverUrl" fit="scale-down" :width="width"></el-image>
  </div>
</template>

<script setup>
import { ref, reactive, getCurrentInstance, nextTick,computed } from "vue"
const { proxy } = getCurrentInstance();

const props = defineProps({
  serverUrl: {
    type: String,
    default: "",
  },
  width: {
    type: Number,
    default: 100,
  },
  height: {
    type: Number,
    default: 100,
  },
  showPlay:{
  type:Boolean,
  default:false
  },
  fileId:{
    type:[String,Number],
  },
  partType:{
    type:String,
    default:'avatar'
  },
  fileType:{
    type:Number,
    default:0
  },
  forceGet:{
    type:Boolean,
    default:false
  }

})

const serverUrl=computed(()=>{
    if(!props.fileId){
        return;
    }
    return ''
})

</script>

<style lang="scss" scoped>
</style>
