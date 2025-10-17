<!-- 被搜素显示的图片=>显示图片 -->
<template>
  <div class="user-avatar" @click="showDetailHandler"
  :style="{width:width+'px',height:width+'px',borderRadius:borderRadius+'px'}">
    <show-local-image 
    :width="width" 
    :fileId="userId" 
    partType="avatar"
     :forceGet="true"></show-local-image>
  </div>
</template>1

<script setup>
import { ref, reactive, getCurrentInstance, nextTick } from "vue"
const { proxy } = getCurrentInstance();

const props = defineProps({
  userId: {
    type: String,
   
  },
  width: {
    type: Number,
    default: 40,
  },
  borderRadius: {//直角圆角图片
      type:Number,
      default:0
  },
  showDetail:{
    type:Boolean,
    default:false
  }

})
const showDetailHandler = () => {
  if (props.showDetail) {
  return
    //  proxy.$store.commit("setUserDetail", props.userId)
  }
  //查看图片详情
}
</script>

<style lang="scss" scoped>
.user-avatar {
    background:#d3d3d3;
    display:flex;
    overflow:hidden;
    cursor:pointer;
    align-items:center;
    justify-content:center;
 
}
</style>
