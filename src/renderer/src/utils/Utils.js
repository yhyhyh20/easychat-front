import moment from 'moment'

const isEmpty=(str)=>{
    if(str==null||str==undefined||str==""){
        return true; 
    }
    return false;
}
const getAreaInfo=(area)=>{//获取区域信息
    if(isEmpty(area)){
        return "-"
    }
    return area.replace(","," ")
}

const formatDate = (timestamp) => {
    const timestampTime = moment(timestamp)
    const today = moment().format("YYYYMMDD")
    const targetDay = timestampTime.format("YYYYMMDD")
    const daysDiff = moment(today, "YYYYMMDD").diff(moment(targetDay, "YYYYMMDD"), 'days')
    
    if (daysDiff === 0) {
        return timestampTime.format("HH:mm")
    } else if (daysDiff === 1) {
        return "昨天"
    } else if (daysDiff >= 2 && daysDiff < 7) {
        // 大于1天小于7天显示星期几
        const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
        return weekdays[timestampTime.day()]
    } else {
        // 显示年月日
        return timestampTime.format("YY/MM/DD")
    }
}

export default{
    isEmpty:isEmpty
    ,getAreaInfo:getAreaInfo
    ,formatDate:formatDate
}